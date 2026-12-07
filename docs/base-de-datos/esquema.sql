-- Sistema de Inteligencia Territorial (RNI) · esquema inicial
-- PostgreSQL 15 o superior en Supabase. Ejecutar sobre un proyecto vacío.
-- Todo va en una transacción: si algo falla, no queda nada a medias.
--
-- Privacidad (Ley 1581): ninguna tabla admite datos de víctimas individuales; solo conteos agregados.
-- La única información personal es la cuenta de los funcionarios (auth.users y rni.usuario).

begin;

create extension if not exists postgis with schema extensions;

-- Esquema propio, que NO debe añadirse a los esquemas expuestos por la Data API de Supabase.
create schema rni;
revoke all on schema rni from public, anon, authenticated;

-- ───────────────────────── Territorio y catálogos ─────────────────────────

create table rni.departamento (
  codigo_divipola char(2) primary key check (codigo_divipola ~ '^[0-9]{2}$'),
  nombre          text not null unique,
  geometria       extensions.geometry(MultiPolygon, 4326)
);

create table rni.municipio (
  codigo_divipola char(5) primary key check (codigo_divipola ~ '^[0-9]{5}$'),
  codigo_dpto     char(2) not null references rni.departamento,
  nombre          text not null,
  geometria       extensions.geometry(MultiPolygon, 4326),
  check (left(codigo_divipola, 2) = codigo_dpto)
);

-- Variantes de escritura para homologar DIVIPOLA (HU-01).
create table rni.alias_municipio (
  codigo_municipio  char(5) not null references rni.municipio on delete cascade,
  alias_normalizado text not null,
  primary key (codigo_municipio, alias_normalizado)
);

create table rni.hecho_victimizante (
  codigo_hecho text primary key,
  nombre       text not null unique
);

create table rni.programa (
  codigo_programa text primary key,
  nombre          text not null unique
);

-- ───────────────────────── Acceso ─────────────────────────

-- La contraseña, el correo y los tokens los administra Supabase Auth.
create table rni.usuario (
  id_usuario uuid primary key references auth.users (id),
  nombre     text not null,
  rol        text not null check (rol in ('ADMINISTRADOR', 'ANALISTA', 'DIRECTIVO')),
  activo     boolean not null default true,
  creado_en  timestamptz not null default now()
);

-- ───────────────────────── Ingesta y calidad ─────────────────────────

create table rni.fuente_datos (
  id_fuente      smallint generated always as identity primary key,
  codigo         text not null unique,
  nombre         text not null,
  entidad_origen text not null,
  tipo_dataset   text not null check (tipo_dataset in ('POBLACION_VICTIMA', 'OFERTA_INSTITUCIONAL')),
  periodicidad   text not null
);

create table rni.carga_etl (
  id_carga               bigint generated always as identity primary key,
  id_usuario             uuid not null references rni.usuario,
  id_fuente              smallint not null references rni.fuente_datos,
  id_carga_origen        bigint references rni.carga_etl,  -- reintento de otra carga (HU-07)
  archivo                text not null,
  hash_archivo           char(64) not null,                -- SHA-256; el archivo no se guarda
  version_contrato       smallint not null default 1,
  fecha                  timestamptz not null default now(),
  estado                 text not null default 'PROCESANDO'
                         check (estado in ('PROCESANDO', 'EXITOSO', 'AJUSTADO', 'FALLA', 'DESCARTADA')),
  filas_leidas           integer not null default 0 check (filas_leidas >= 0),
  filas_exitosas         integer not null default 0 check (filas_exitosas >= 0),
  filas_rechazadas       integer not null default 0 check (filas_rechazadas >= 0),
  filas_divipola_validas integer not null default 0 check (filas_divipola_validas >= 0),
  check (estado = 'PROCESANDO' or filas_exitosas + filas_rechazadas = filas_leidas),
  check (filas_divipola_validas <= filas_leidas)
);

-- Nunca guarda el valor rechazado. `columna` se limita al contrato para que un encabezado
-- inesperado (que podría ser un dato personal) no quede registrado.
create table rni.excepcion_etl (
  id_excepcion bigint generated always as identity primary key,
  id_carga     bigint not null references rni.carga_etl on delete cascade,
  fila         integer check (fila > 0),  -- nulo: afecta a todo el archivo
  columna      text check (columna in (
                 'codigo_divipola', 'departamento', 'municipio', 'anio', 'fecha_corte',
                 'hecho_victimizante', 'personas_caracterizadas', 'necesidad_ayuda_humanitaria',
                 'necesidad_educacion', 'necesidad_vivienda', 'necesidad_reparacion', 'programa',
                 'cupos_asignados', 'recursos_asignados_cop', 'recursos_ejecutados_cop')),
  regla        text not null check (regla ~ '^[A-Z_]+$'),  -- código, no texto libre
  severidad    text not null check (severidad in ('RECHAZO', 'AJUSTE'))
);

create table rni.dimension_calidad (
  id_carga         bigint not null references rni.carga_etl on delete cascade,
  nombre_dimension text not null check (nombre_dimension in ('COMPLETITUD', 'CONSISTENCIA', 'VALIDEZ')),
  puntaje          numeric(5, 2) not null check (puntaje between 0 and 100),
  primary key (id_carga, nombre_dimension)
);

-- ───────────────────────── Datos territoriales agregados ─────────────────────────

create table rni.poblacion_victima (
  codigo_municipio        char(5) not null references rni.municipio,
  anio                    smallint not null check (anio between 2000 and 2100),
  codigo_hecho            text not null references rni.hecho_victimizante,
  personas_caracterizadas integer not null check (personas_caracterizadas >= 0),
  fecha_corte             date not null,
  id_carga                bigint not null references rni.carga_etl,
  primary key (codigo_municipio, anio, codigo_hecho)
);

-- Que la necesidad no supere las personas caracterizadas lo valida el dominio del backend.
create table rni.necesidad_programa (
  codigo_municipio       char(5) not null,
  anio                   smallint not null,
  codigo_hecho           text not null,
  codigo_programa        text not null references rni.programa,
  personas_con_necesidad integer not null check (personas_con_necesidad >= 0),
  primary key (codigo_municipio, anio, codigo_hecho, codigo_programa),
  foreign key (codigo_municipio, anio, codigo_hecho) references rni.poblacion_victima on delete cascade
);

-- Sin llave hacia la necesidad: la oferta puede cargarse antes que la población.
create table rni.oferta_programa (
  codigo_municipio        char(5) not null references rni.municipio,
  anio                    smallint not null check (anio between 2000 and 2100),
  codigo_hecho            text not null references rni.hecho_victimizante,
  codigo_programa         text not null references rni.programa,
  cupos_asignados         integer not null check (cupos_asignados >= 0),
  recursos_asignados_cop  bigint not null check (recursos_asignados_cop >= 0),
  recursos_ejecutados_cop bigint not null check (recursos_ejecutados_cop >= 0),
  fecha_corte             date not null,
  id_carga                bigint not null references rni.carga_etl,
  primary key (codigo_municipio, anio, codigo_hecho, codigo_programa),
  check (recursos_ejecutados_cop <= recursos_asignados_cop)
);

-- ───────────────────────── Auditoría ─────────────────────────

-- Sin campos de texto libre, para que no pueda colarse información personal.
create table rni.log_auditoria (
  id_evento  bigint generated always as identity primary key,
  fecha      timestamptz not null default now(),
  id_usuario uuid references rni.usuario,
  accion     text not null check (accion in (
               'INGRESO', 'INGRESO_FALLIDO', 'CARGA', 'DESCARTE_CARGA', 'RECHAZO_DATOS_PERSONALES')),
  id_carga   bigint references rni.carga_etl,
  cantidad   integer check (cantidad >= 0)
);

-- ───────────────────────── Vistas calculadas ─────────────────────────

-- No sumar `personas_caracterizadas` desde aquí: se repite por programa.
-- Sin oferta cargada, la brecha es nula («sin dato»), nunca 0 %.
-- El nivel (alta, media, baja) lo clasifica el dominio del backend.
create view rni.indicador_territorial with (security_invoker = true) as
select
  n.codigo_municipio,
  n.anio,
  n.codigo_hecho,
  n.codigo_programa,
  p.personas_caracterizadas,
  n.personas_con_necesidad,
  o.cupos_asignados,
  o.recursos_asignados_cop,
  o.recursos_ejecutados_cop,
  case when o.cupos_asignados is not null
       then greatest(n.personas_con_necesidad - o.cupos_asignados, 0)
  end as personas_sin_cubrir,
  case when o.cupos_asignados is not null and n.personas_con_necesidad > 0
       then round(100.0 * greatest(n.personas_con_necesidad - o.cupos_asignados, 0)
                  / n.personas_con_necesidad, 2)
  end as brecha_pct
from rni.necesidad_programa n
join rni.poblacion_victima p using (codigo_municipio, anio, codigo_hecho)
left join rni.oferta_programa o using (codigo_municipio, anio, codigo_hecho, codigo_programa);

-- Brecha anual por departamento: razón de sumas, no promedio de porcentajes.
create view rni.serie_brecha with (security_invoker = true) as
select
  left(codigo_municipio, 2) as codigo_dpto,
  anio,
  round(100.0 * sum(personas_sin_cubrir)
        / nullif(sum(personas_con_necesidad) filter (where cupos_asignados is not null), 0), 2) as brecha_pct
from rni.indicador_territorial
group by 1, 2;

create view rni.log_validacion with (security_invoker = true) as
select id_carga, regla, severidad, count(*) as registros
from rni.excepcion_etl
group by id_carga, regla, severidad;

create view rni.fuente_estado with (security_invoker = true) as
select
  f.id_fuente,
  f.codigo,
  f.nombre,
  f.entidad_origen,
  c.fecha          as ultima_actualizacion,
  c.filas_exitosas as registros,
  d.puntaje        as validez
from rni.fuente_datos f
left join lateral (
  select id_carga, fecha, filas_exitosas
  from rni.carga_etl
  where id_fuente = f.id_fuente and estado in ('EXITOSO', 'AJUSTADO')
  order by fecha desc
  limit 1
) c on true
left join rni.dimension_calidad d on d.id_carga = c.id_carga and d.nombre_dimension = 'VALIDEZ';

-- ───────────────────────── Índices ─────────────────────────

create index on rni.municipio (codigo_dpto);
create index on rni.municipio using gist (geometria);
create index on rni.carga_etl (id_fuente, fecha desc);
create index on rni.excepcion_etl (id_carga);
create index on rni.poblacion_victima (anio, codigo_hecho);
create index on rni.necesidad_programa (anio, codigo_programa);
create index on rni.oferta_programa (anio, codigo_programa);

-- ───────────────────────── Seguridad ─────────────────────────

-- RLS sin políticas: niega todo a los roles públicos. El backend se conecta con un rol
-- que la omite y aplica los permisos en sus casos de uso.
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'rni' loop
    execute format('alter table rni.%I enable row level security', t.tablename);
  end loop;
end $$;

-- ───────────────────────── Datos de catálogo ─────────────────────────

insert into rni.hecho_victimizante (codigo_hecho, nombre) values
  ('DESPLAZAMIENTO_FORZADO', 'Desplazamiento forzado'),
  ('HOMICIDIO', 'Homicidio'),
  ('DESAPARICION_FORZADA', 'Desaparición forzada'),
  ('CONFINAMIENTO', 'Confinamiento');

insert into rni.programa (codigo_programa, nombre) values
  ('AYUDA_HUMANITARIA', 'Ayuda humanitaria'),
  ('EDUCACION', 'Educación'),
  ('VIVIENDA', 'Vivienda'),
  ('REPARACION', 'Reparación');

insert into rni.fuente_datos (codigo, nombre, entidad_origen, tipo_dataset, periodicidad) values
  ('CARACTERIZACION', 'Caracterización de población', 'Unidad para las Víctimas',
   'POBLACION_VICTIMA', 'Mensual'),
  ('OFERTA', 'Oferta de programas', 'Entidades territoriales',
   'OFERTA_INSTITUCIONAL', 'Trimestral');

commit;

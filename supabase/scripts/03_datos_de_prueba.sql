-- Datos SINTÉTICOS de población y oferta para todos los municipios, 2023 a 2025. No son cifras reales.
-- Requiere 01 y 02. No sobrescribe: si ya hay datos, se detiene.
-- Este atajo no pasa por las validaciones de la carga; para probarlas, sube los CSV desde la aplicación.

begin;

do $$
begin
  if not exists (select 1 from rni.municipio) then
    raise exception 'Ejecuta primero 01_catalogos.sql';
  end if;
  if not exists (select 1 from rni.usuario where rol = 'ADMINISTRADOR' and activo) then
    raise exception 'Ejecuta primero 02_usuarios.sql: falta un administrador';
  end if;
  if exists (select 1 from rni.poblacion_victima) or exists (select 1 from rni.oferta_programa) then
    raise exception 'Ya hay datos cargados. Para reemplazarlos ejecuta antes 99_borrar_datos.sql';
  end if;
end $$;

-- Número entre 0 y 1 que depende solo de la clave: siempre salen los mismos datos.
create or replace function pg_temp.azar(clave text) returns double precision language sql immutable as
$$ select (('x' || substr(md5(clave), 1, 7))::bit(28)::int) / 268435456.0::double precision $$;

create temp table prueba on commit drop as
with codigos as (
  select codigo_divipola::text as codigo from rni.municipio
), municipios as (
  select
    codigo,
    80 + floor(pg_temp.azar(codigo || 'tamano') * 5921)::int as tamano,
    0.45 + pg_temp.azar(codigo || 'cobertura') * 0.55 as cobertura,
    pg_temp.azar(codigo || 'sin_oferta') < 0.08 as sin_oferta,  -- municipios «sin dato»
    case when pg_temp.azar(codigo || 'segundo') < 0.5 then
      (array['HOMICIDIO', 'DESAPARICION_FORZADA', 'CONFINAMIENTO'])
        [1 + floor(pg_temp.azar(codigo || 'cual') * 3)::int]
    end as segundo_hecho
  from codigos
)
select
  m.codigo,
  h.hecho,
  a.anio::smallint as anio,
  m.cobertura,
  m.sin_oferta,
  greatest(1, floor(
    m.tamano * (0.85 + pg_temp.azar(m.codigo || h.hecho || a.anio) * 0.3)
    / case when h.hecho = 'DESPLAZAMIENTO_FORZADO' then 1 else 5 end
  ))::int as personas
from municipios m
cross join lateral (values ('DESPLAZAMIENTO_FORZADO'), (m.segundo_hecho)) as h (hecho)
cross join generate_series(2023, 2025) as a (anio)
where h.hecho is not null;

create temp table prueba_necesidad on commit drop as
select
  p.*,
  g.codigo_programa,
  floor(p.personas * (0.15 + pg_temp.azar(p.codigo || p.hecho || p.anio || g.codigo_programa) * 0.55))::int
    as necesidad
from prueba p
cross join rni.programa g;

-- Una carga por fuente, para que el historial y la calidad muestren de dónde salen los datos.
create temp table prueba_carga (id_carga bigint, tipo text, filas integer) on commit drop;

with nuevas as (
  insert into rni.carga_etl
    (id_usuario, id_fuente, archivo, hash_archivo, estado, filas_leidas, filas_exitosas, filas_divipola_validas)
  select
    (select id_usuario from rni.usuario where rol = 'ADMINISTRADOR' and activo order by creado_en limit 1),
    f.id_fuente,
    'datos_de_prueba_' || lower(f.tipo_dataset) || '.sql',
    encode(sha256(convert_to('prueba ' || f.tipo_dataset, 'UTF8')), 'hex'),
    'EXITOSO', n.filas, n.filas, n.filas
  from (values
    ('POBLACION_VICTIMA', (select count(*)::int from prueba)),
    ('OFERTA_INSTITUCIONAL', (select count(*)::int from prueba_necesidad where not sin_oferta))
  ) as n (tipo, filas)
  join rni.fuente_datos f on f.tipo_dataset = n.tipo
  returning id_carga, id_fuente, filas_exitosas
)
insert into prueba_carga
select n.id_carga, f.tipo_dataset, n.filas_exitosas
from nuevas n
join rni.fuente_datos f using (id_fuente);

insert into rni.dimension_calidad (id_carga, nombre_dimension, puntaje)
select c.id_carga, d.nombre, 100
from prueba_carga c
cross join (values ('COMPLETITUD'), ('CONSISTENCIA'), ('VALIDEZ')) as d (nombre);

insert into rni.poblacion_victima
  (codigo_municipio, anio, codigo_hecho, personas_caracterizadas, fecha_corte, id_carga)
select p.codigo, p.anio, p.hecho, p.personas, make_date(p.anio, 12, 31), c.id_carga
from prueba p
cross join prueba_carga c
where c.tipo = 'POBLACION_VICTIMA';

insert into rni.necesidad_programa
  (codigo_municipio, anio, codigo_hecho, codigo_programa, personas_con_necesidad)
select codigo, anio, hecho, codigo_programa, necesidad
from prueba_necesidad;

insert into rni.oferta_programa
  (codigo_municipio, anio, codigo_hecho, codigo_programa, cupos_asignados,
   recursos_asignados_cop, recursos_ejecutados_cop, fecha_corte, id_carga)
select
  o.codigo, o.anio, o.hecho, o.codigo_programa, o.cupos,
  o.cupos * o.valor_cupo,
  floor(o.cupos * o.valor_cupo * o.ejecucion)::bigint,
  make_date(o.anio, 12, 31),
  c.id_carga
from (
  select
    n.*,
    floor(n.necesidad * least(1.1,
      n.cobertura * (0.85 + pg_temp.azar(n.codigo || n.hecho || n.anio || n.codigo_programa || 'cupos') * 0.3)
    ))::int as cupos,
    800000 + floor(pg_temp.azar(n.codigo || n.hecho || n.anio || n.codigo_programa || 'valor') * 3200001)::bigint
      as valor_cupo,
    0.4 + pg_temp.azar(n.codigo || n.hecho || n.anio || n.codigo_programa || 'ejecucion') * 0.6 as ejecucion
  from prueba_necesidad n
  where not n.sin_oferta
) o
cross join prueba_carga c
where c.tipo = 'OFERTA_INSTITUCIONAL';

insert into rni.log_auditoria (id_usuario, accion, id_carga, cantidad)
select ce.id_usuario, 'CARGA', ce.id_carga, c.filas
from prueba_carga c
join rni.carga_etl ce using (id_carga);

commit;

select
  (select count(*) from rni.poblacion_victima) as filas_poblacion,
  (select count(*) from rni.necesidad_programa) as filas_necesidad,
  (select count(*) from rni.oferta_programa) as filas_oferta;

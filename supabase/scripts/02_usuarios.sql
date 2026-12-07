-- Asigna rol a las cuentas creadas en Authentication > Users. Se puede repetir.
-- Las contraseñas las define Supabase: aquí no van.
-- Si usas otros correos, cámbialos en el editor de Supabase; no subas correos reales al repositorio.

with cuentas (correo, nombre, rol) as (
  values
    ('admin@ejemplo.test', 'Administrador', 'ADMINISTRADOR'),
    ('analista@ejemplo.test', 'Analista', 'ANALISTA'),
    ('directivo@ejemplo.test', 'Directivo', 'DIRECTIVO')
), registradas as (
  insert into rni.usuario (id_usuario, nombre, rol)
  select u.id, c.nombre, c.rol
  from cuentas c
  join auth.users u on lower(u.email) = lower(c.correo)
  on conflict (id_usuario) do update set nombre = excluded.nombre, rol = excluded.rol, activo = true
)
select
  c.correo,
  c.rol,
  case when u.id is null then 'FALTA: créala en Authentication > Users y repite' else 'registrada' end as estado
from cuentas c
left join auth.users u on lower(u.email) = lower(c.correo);

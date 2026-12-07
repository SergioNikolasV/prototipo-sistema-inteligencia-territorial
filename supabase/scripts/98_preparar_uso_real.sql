-- Deja la base lista para usarla de verdad, después de las pruebas. No se puede deshacer.
-- Borra cargas, datos territoriales y auditoría, y reinicia la numeración. Conserva los catálogos.
-- Quita el rol a las cuentas @ejemplo.test solo si ya existe otro administrador activo.

begin;

truncate
  rni.log_auditoria,
  rni.excepcion_etl,
  rni.dimension_calidad,
  rni.necesidad_programa,
  rni.oferta_programa,
  rni.poblacion_victima,
  rni.carga_etl
restart identity;

delete from rni.usuario u
using auth.users a
where a.id = u.id_usuario
  and a.email ilike '%@ejemplo.test'
  and exists (
    select 1
    from rni.usuario r
    join auth.users ra on ra.id = r.id_usuario
    where r.rol = 'ADMINISTRADOR' and r.activo and ra.email not ilike '%@ejemplo.test'
  );

commit;

select
  (select count(*) from rni.municipio) as municipios,
  (select count(*) from rni.carga_etl) as cargas,
  (select count(*) from rni.log_auditoria) as eventos_auditoria,
  (select coalesce(string_agg(a.email || ' (' || u.rol || ')', ', ' order by u.rol), 'ninguno')
   from rni.usuario u join auth.users a on a.id = u.id_usuario) as usuarios_con_rol;

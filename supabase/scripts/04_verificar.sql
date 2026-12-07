-- Resumen de lo que hay en la base. Solo lee.

select 'departamentos (33)' as dato, count(*)::text as valor from rni.departamento
union all
select 'municipios (1122)', count(*)::text from rni.municipio
union all
select 'usuarios activos', coalesce(string_agg(rol || ': ' || cantidad, ', ' order by rol), 'ninguno')
from (select rol, count(*) as cantidad from rni.usuario where activo group by rol) r
union all
select 'cargas', count(*)::text from rni.carga_etl
union all
select 'filas de población', count(*)::text from rni.poblacion_victima
union all
select 'filas de oferta', count(*)::text from rni.oferta_programa
union all
select 'brecha nacional 2025 (%)', coalesce(round(
  100.0 * sum(personas_sin_cubrir)
  / nullif(sum(personas_con_necesidad) filter (where cupos_asignados is not null), 0), 1)::text, 'sin dato')
from rni.indicador_territorial
where anio = 2025;

-- Borra TODAS las cargas y sus datos para empezar de nuevo. No se puede deshacer.
-- Conserva catálogos, usuarios y la auditoría.

begin;

update rni.log_auditoria set id_carga = null where id_carga is not null;
delete from rni.oferta_programa;
delete from rni.poblacion_victima;  -- arrastra las necesidades por programa
delete from rni.carga_etl;          -- arrastra excepciones y dimensiones de calidad

commit;

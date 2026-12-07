# Modelo de datos

Archivos: [`esquema.sql`](esquema.sql) · [`diagrama-er.png`](diagrama-er.png) (para el documento) · [`diagrama-er.svg`](diagrama-er.svg) (vectorial).

Estado: propuesta. El SQL **no se ha ejecutado**: no hay PostgreSQL en el equipo.

## 1. Texto para el entregable

El sistema usa PostgreSQL con la extensión PostGIS, alojado en Supabase. El modelo amplía el esquema mínimo del Hito 2 y conserva sus nueve nombres. Tiene 14 tablas, en cuatro grupos, y 4 vistas calculadas. La cuenta de acceso (`auth.users`) la administra Supabase Auth.

| Grupo | Tablas | Función |
|---|---|---|
| Acceso y auditoría | `usuario`, `log_auditoria` | Rol de cada funcionario y registro de acciones |
| Ingesta y calidad | `fuente_datos`, `carga_etl`, `excepcion_etl`, `dimension_calidad` | Qué se cargó, quién, qué se rechazó y con qué calidad |
| Datos territoriales | `poblacion_victima`, `necesidad_programa`, `oferta_programa` | Conteos agregados por municipio, año, hecho y programa |
| Territorio y catálogos | `departamento`, `municipio`, `alias_municipio`, `hecho_victimizante`, `programa` | DIVIPOLA, geometrías y listas controladas |

![Diagrama entidad-relación](diagrama-er.png)

*Figura. Diagrama entidad-relación del Sistema de Inteligencia Territorial. Elaboración propia.*

### Relaciones

| Relación | Cardinalidad |
|---|---|
| `auth.users` – `usuario` | 1 a 0..1 |
| `usuario` – `carga_etl` y `log_auditoria` | 1 a muchos |
| `fuente_datos` – `carga_etl` | 1 a muchos |
| `carga_etl` – `carga_etl` (reintento) | 1 a muchos, opcional |
| `carga_etl` – `excepcion_etl`, `dimension_calidad`, `poblacion_victima`, `oferta_programa`, `log_auditoria` | 1 a muchos |
| `departamento` – `municipio` | 1 a muchos |
| `municipio` – `alias_municipio`, `poblacion_victima`, `oferta_programa` | 1 a muchos |
| `hecho_victimizante` – `poblacion_victima`, `oferta_programa` | 1 a muchos |
| `poblacion_victima` – `necesidad_programa` | 1 a muchos, llave compuesta (municipio, año, hecho) |
| `programa` – `necesidad_programa`, `oferta_programa` | 1 a muchos |

`necesidad_programa` y `oferta_programa` no se unen por llave foránea, porque pueden cargarse en cualquier orden. La vista `indicador_territorial` las cruza.

### Cambios respecto al Hito 2

| Hito 2 | Ahora | Motivo |
|---|---|---|
| `INDICADOR_TERRITORIAL` (tabla) | Vista sobre población, necesidad y oferta | La brecha no tenía necesidad ni cupos de dónde calcularse |
| `SERIE_BRECHA` (tabla mensual) | Vista anual | Los datos son anuales; no puede desactualizarse |
| `USUARIO` | Sin correo ni contraseña; con estado | Supabase Auth guarda las credenciales cifradas |
| `CARGA_ETL` | Fuente, huella del archivo, versión del contrato, conteos y reintento | Trazabilidad (HU-07) |
| `LOG_VALIDACION` (tabla) | Vista sobre `excepcion_etl` | Se necesita fila y columna (HU-03) |
| `FUENTE_DATOS` (fecha, registros, validez) | Vista `fuente_estado` | Se calculan desde la última carga |
| `DIMENSION_CALIDAD` | Por carga y no por fuente | Permite la tendencia |
| — | Catálogos, alias de municipio y auditoría | HU-01, HU-02 y HU-05 |

### Privacidad y seguridad

- Solo hay conteos agregados. Ninguna tabla de datos admite nombres, documentos ni direcciones.
- Las excepciones y la auditoría no tienen campos de texto libre ni guardan el valor rechazado.
- Las tablas viven en el esquema `rni`, fuera de la API pública de Supabase, con RLS activado sin políticas.
- Solo el backend accede a la base.

Fuera de este esquema, para una fase posterior: alertas (HU-09), vistas guardadas (HU-11) y sincronización con versiones (HU-12). Hoy, recargar la misma clave reemplaza el dato.

## 2. Migraciones: Prisma y alternativas

**Recomendación: migraciones en SQL con la CLI de Supabase. No usar Prisma.**

| Opción | A favor | En contra |
|---|---|---|
| **SQL + CLI de Supabase** | El SQL es la única definición; PostGIS, vistas y RLS sin límites; `db push` no necesita Docker | Los cambios se escriben a mano; `db diff` sí necesita Docker |
| Alembic | Propio de Python; permite revertir | Vistas y RLS igual van a mano; el esquema se define dos veces (modelos y base) |
| Prisma | Muy cómodo en TypeScript | El backend es Python |
| Solo el editor SQL | Inmediato | Sin historial en Git |

Por qué no Prisma:

- Su cliente para Python [ya no se mantiene](https://www.github.com/RobertCraigie/prisma-client-py/releases) (proyecto archivado en 2025).
- Usarlo solo para migrar añade Node al backend y una segunda descripción del esquema.
- Invita a que Next.js consulte la base directamente, lo que rompe la arquitectura.
- Su soporte de PostGIS ha [mejorado](https://www.prisma.io/docs/orm/extensions/postgis), así que ese ya no es el argumento; las [vistas](https://www.prisma.io/blog/prisma-orm-8-closes-330-most-requested-issues) aún dependen de la versión.

Tendría sentido si el backend fuera Node.

## 3. Aplicación en Supabase

1. Crear el proyecto y ejecutar `esquema.sql` en el editor SQL. Va en una transacción: si falla, no queda nada.
2. No añadir `rni` a los esquemas expuestos de la API.
3. Para el backend, usar la cadena **Session pooler** (puerto 5432). La [conexión directa usa IPv6](https://supabase.com/docs/guides/database/connecting-to-postgres) por defecto.
4. Crear los usuarios de prueba en Authentication y asignarles rol:

```sql
insert into rni.usuario (id_usuario, nombre, rol)
values ('<uuid del usuario>', 'Administrador de prueba', 'ADMINISTRADOR');
```

5. Cargar departamentos y municipios (script pendiente) antes que cualquier dato.

Cuando se apruebe, `esquema.sql` pasa a `supabase/migrations/` como primera migración.

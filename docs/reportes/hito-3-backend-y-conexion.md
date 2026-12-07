# Reporte · Hito 3 · Backend e interfaz conectada

Plan: `docs/plan-hito-3.md`. Fecha: 2026-12-07. Rama: `main`.

## Resumen

El recorrido ingresar → cargar → validar → guardar → ver la brecha en el mapa y la ficha está construido. Se probó de punta a punta **con la base de datos sustituida por memoria**; falta repetirlo contra Supabase, porque aún no hay `backend/.env`.

## Hecho

- **Backend (`backend/`):** FastAPI con módulos `identity`, `etl`, `territory` y `quality`, cada uno con dominio, aplicación, infraestructura y API. Adaptadores para PostgreSQL, Supabase Auth y lectura de CSV y XLSX.
- **Privacidad:** lista cerrada de columnas. Un archivo con una columna personal se rechaza completo; el log guarda fila, columna y regla, nunca el valor.
- **Base de datos:** el esquema pasó a `supabase/migrations/`. Scripts para cargar catálogos, registrar usuarios y verificar consultas.
- **Datos:** DIVIPOLA (1122 municipios, 33 departamentos), plantillas en `contracts/` y generador de muestras sintéticas.
- **Interfaz:** con `API_URL` usa el backend y pide correo y contraseña; sin ella funciona en **modo demostración** con datos sintéticos, como respaldo para la sustentación.
- **Pantallas:** brecha numérica con estado «sin dato», filtros efectivos, ficha municipal con CSV e impresión, carga real de archivos, calidad calculada desde las cargas y permisos por rol.
- **Textos:** se retiraron cifras, botones y avisos que no correspondían a nada real.

## Verificación

| Comprobación | Resultado |
|---|---|
| `pytest` | 54 pruebas |
| `lint-imports` | 2 contratos cumplidos |
| TypeScript, ESLint, build de Next | Sin errores |
| Vitest | 112 pruebas |
| Recorrido por HTTP (Next compilado + API) | Ingreso, cargas, rechazo de columna personal, roles, mapa, filtros, ficha y calidad |

Los pasos de `pnpm check` se ejecutaron uno por uno.

El recorrido detectó un defecto, ya corregido y con prueba: al cargar un archivo grande con la sesión vencida, se cortaba la conexión y no se veía el motivo.

## Sin verificar

- Las consultas SQL no han corrido contra una base real. `scripts/verificar_base.py` es la comprobación.
- El ingreso con Supabase Auth solo se probó con respuestas simuladas.
- No hubo revisión visual en el navegador: estilos, mapa, impresión de la ficha y letra al 200 %.
- El script del recorrido fue temporal y no quedó en el repositorio.

## Limitaciones

- El token de Supabase vence en cerca de una hora y no se renueva: hay que ingresar de nuevo.
- Las geometrías no están en la base; el mapa usa GeoJSON estático.
- El modo demostración no lee el archivo que se carga.

## Puesta en marcha

Ver `backend/README.md`. Después, crear `.env.local` en la raíz con `API_URL=http://127.0.0.1:8000`.

## Estado en Git

Cambios **sin preparar y sin commit**. Mensaje sugerido:

```
feat(hito-3): backend FastAPI, esquema de datos y conexión de la interfaz
```

## Siguiente

1. Configurar `backend/.env`, ejecutar la verificación y cargar las muestras.
2. Recorrido en el navegador y correcciones.
3. Informe del Hito 3 y fe de erratas (entre otras, la evolución es anual y no mensual).

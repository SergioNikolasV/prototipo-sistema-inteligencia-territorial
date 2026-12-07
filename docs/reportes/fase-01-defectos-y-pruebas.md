# Reporte · Fase 1 · Defectos y red de pruebas

Plan: `docs/plan-clean-architecture.md`, fase 1. Rama: `arquitectura/clean-architecture`. Fecha: 2026-12-06.

## Resumen

Las reglas de negocio que estaban escritas a mano en datos y pantallas ahora viven en el dominio y tienen pruebas. Se corrigieron los defectos de coherencia detectados en el diagnóstico y se añadió la red de pruebas que protege las migraciones de las fases siguientes.

Estado: `pnpm check` (tipos, lint, 49 pruebas en 8 archivos y build de producción) en verde sobre el estado final de la fase.

## Cambios que se ven en pantalla

| Antes | Ahora |
|---|---|
| Índice de calidad fijo en 84 % | 93,1 %, calculado con 40 % completitud + 35 % consistencia + 25 % validez |
| El nivel de brecha podía contradecir el porcentaje (Cali: «baja» con 32 %) | El nivel sale siempre del porcentaje; cambia la distribución de colores del mapa sintético |
| La ficha del municipio pintaba la brecha en rojo para cualquier valor | El color del punto y del porcentaje corresponde al nivel (Bogotá, 31 %, en ámbar) |
| «Aplicar filtros (1)» sin haber filtrado nada | El año por defecto no cuenta como filtro |
| Un archivo inválido se ignoraba sin aviso y los 50 MB no se validaban | Mensaje de error para extensión inválida, archivo vacío y más de 50 MB |
| Un valor como `99,8%` corría las columnas del CSV exportado | Serializador único con comillas y neutralización de fórmulas |

## Construido

| Pieza | Archivo |
|---|---|
| `classifyBreach` y umbrales 20 / 35 | `src/domain/indicators/breach-level.ts` |
| `computeQualityIndex` y ponderaciones | `src/domain/quality/quality-index.ts` |
| `isFilterActive`, `countActiveFilters` | `src/domain/filters/territorial-filters.ts` |
| `validateEtlFile` y límite de 50 MB | `src/domain/etl/etl-load.ts` |
| `toCsv`, `toCsvField` | `src/lib/csv.ts` (usado por las tres exportaciones) |
| Configuración de Vitest 5.1.2 y scripts `test` / `check` | `vitest.config.mts`, `package.json` |

Las pruebas cubren los límites de cada regla (19,99 / 20 / 35 / 35,01; 50 MB y un byte más), la búsqueda de municipios y la coherencia de los datos sintéticos con el dominio.

## Verificación

Comprobado en el navegador sobre el build de producción local:

- Calidad: el medidor muestra 93,1 % y el arco coincide.
- Mapa: ficha de Bogotá en ámbar con 31 %; el botón de filtros sin contador por defecto.
- ETL: los tres rechazos muestran su mensaje; un `.csv` válido habilita el procesamiento; un rechazo posterior conserva el archivo válido anterior.

Sin comprobar:

- La descarga de los CSV desde la interfaz (el serializador sí tiene pruebas unitarias).
- Los dos últimos ajustes de `UploadPanel.tsx` (limpiar el error al quitar el archivo y poder volver a elegir el mismo) se validaron con `pnpm check`, no en el navegador.
- El mensaje de error en modo de alto contraste.

## Supuestos por confirmar

- **D04:** los umbrales 20 % y 35 % salen de la leyenda del prototipo. Falta confirmación institucional.
- **D05:** el índice se calcula siempre; se asume que 84 % era un dato sintético.

## Observaciones fuera de alcance

- En el panel de navegador integrado, con esquema oscuro emulado, el fondo de la consola se ve negro detrás de las tarjetas. `html` y `body` no declaran color de fondo y la página pide esquema claro, así que probablemente es un efecto del panel; no se comprobó en un navegador convencional.
- En local, la consola registra un 404 de `/_vercel/insights/script.js`: es la analítica de Vercel, que solo existe desplegada.
- La ficha del municipio y otras pantallas siguen usando colores en CSS; se consolidan al migrar cada módulo.

## Siguiente

Fase 2, guardarraíles: reglas de fronteras entre capas en modo `warn`, estados de carga y error, carpeta `shared/` y decisión sobre `components/ui/button.tsx`.

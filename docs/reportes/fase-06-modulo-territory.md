# Reporte · Fase 6 · Módulo `territory`

Plan: `docs/plan-clean-architecture.md`, fase 6. Rama: `main`.

## Resumen

El mapa, los filtros y el buscador son ahora el módulo `territory`. Los filtros viven en la URL y las geometrías se descargan como archivo aparte. Con esta fase no queda código en las carpetas antiguas (`src/domain`, `application`, `infrastructure`, `presentation`).

## Construido

```
src/modules/territory/
  domain/          DIVIPOLA, niveles de brecha, indicadores, reglas de filtros
  application/     DTOs, tres puertos, consultas del tablero y del catálogo
  infrastructure/  geometrías DANE y datos sintéticos (server-only)
  composition/     une casos de uso y adaptadores
  presentation/    visor, mapa, filtros, buscador, espacio de trabajo
src/shared/ui/shell/   la parte visual de la consola
scripts/build-geo.mjs  genera public/geo/
```

- `getMapDashboard` recibe los filtros, descarta los valores que no están en el catálogo y decide qué municipio enfocar.
- El bus de eventos `window` se reemplazó por la URL y un contexto de React.
- El shell recibe el buscador y el panel de filtros desde el layout; ya no conoce datos del territorio.
- `map.client.ts` se eliminó. La normalización DANE está en un solo módulo que comparten el servidor y el script.

## Cambios que se notan

- Un enlace como `/mapa?departamento=76&anio=2024` abre el visor con esos filtros, y funcionan «atrás» y «adelante».
- Aplicar filtros desde ETL o Calidad lleva al visor.
- El aviso «Filtros aplicados» describe lo aplicado, no lo que quedó seleccionado en el panel.
- El mapa muestra «Cargando límites territoriales…» y, si falla la descarga, un botón «Reintentar».
- El JavaScript del cliente bajó de 4,0 MB a 1,1 MB. La geometría municipal viaja aparte y comprimida (0,7 MB).

## Cómo ejecutar

`pnpm dev` y `pnpm build` generan `public/geo/` antes de arrancar. Con `next dev` directamente, el mapa no encontrará las geometrías.

## Verificación

- `pnpm check`: tipos, lint sin errores ni avisos, 96 pruebas y build.
- En el navegador: aplicar, limpiar, atrás y adelante, enlace compartido, enlace con valores inválidos, buscador desde el visor y desde Calidad, aplicar desde ETL, cambio de capa, error y reintento de las geometrías, y vista móvil.

Sin comprobar: gestos de arrastre y pellizco sobre el mapa, el panel de filtros en móvil y la descarga del CSV de «Exportar».

## Límites conocidos

- **Año, hecho y programa siguen sin cambiar las cifras.** Departamento y municipio solo cambian qué municipio se enfoca. Los datos son de ejemplo; es la tarea F5-05 (etapa A).
- Por eso el panel («actualizar el mapa y los indicadores») y el aviso emergente («Filtros aplicados a los indicadores territoriales») prometen más de lo que ocurre. No se cambiaron en esta fase.

## Estado en Git

Esta fase queda **sin commit ni preparar**; el índice conserva solo la fase 5. Mensaje sugerido:

```
refactor(fase-6): módulo territory con filtros en la URL y geometrías estáticas
```

## Siguiente

Fase 7, cierre de arquitectura: `server-only` en toda infraestructura y composición, lint de límites en modo `error`, nombres en kebab-case, alias, `README.md` y la lista de revisión de la skill.

# Reporte · Fase 4 · Módulo `quality`

Plan: `docs/plan-clean-architecture.md`, fase 4. Rama: `arquitectura/clean-architecture`.

## Resumen

Calidad de datos es el primer módulo de negocio completo: el servidor calcula, autoriza y arma los reportes, y el navegador solo pinta e interactúa. La pantalla se ve igual que antes.

## Construido

```
src/modules/quality/
  domain/          fuentes de datos y fórmula del índice
  application/     DTOs, puerto QualityRepository, casos de uso (tablero y reporte de auditoría)
  infrastructure/  adaptador y datos sintéticos (server-only)
  composition/     une casos de uso y adaptador
  presentation/    tablero (Server Component), tabla y botón (cliente), Server Action, view model
```

- Los casos de uso exigen un actor y devuelven `Result`.
- La exportación pasó a Server Action. Valida la entrada y rechaza fuentes que no existen.
- `MetricCard` y `PageHeading` pasaron a `shared/ui` con tipos propios: `KpiIndicator` ya no se comparte con calidad.
- `identity` expone `getActor` en su `index.ts`, que es la única vía entre módulos.
- Se eliminaron `quality.client.ts` y las piezas heredadas de calidad.

## Cambios que se notan

- Mientras se genera un reporte, los botones de descarga quedan deshabilitados.
- Si la sesión venció o falla la generación, aparece un mensaje.

## Verificación

- Tipos, lint (0 errores, 5 avisos), 63 pruebas y build.
- En el navegador: índice 93,1 %, tarjetas 92 / 98 / 88, y las dos exportaciones (por fuente y global) con nombre y contenido correctos.

Sin comprobar en el navegador: el mensaje con sesión vencida (cubierto por la prueba del caso de uso) y que el archivo quede guardado en disco, porque la descarga se interceptó.

## Estado en Git

Esta fase queda **sin commit**, a petición del responsable del repositorio. Mensaje sugerido:

```
refactor(fase-4): módulo quality con exportación en servidor
```

## Siguiente

Fase 5, módulo `etl`: puertos asíncronos, comando para procesar el archivo, Server Action y eliminación de `etl.client.ts`.

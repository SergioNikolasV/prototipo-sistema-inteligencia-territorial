# Reporte · Fase 2 · Guardarraíles

Plan: `docs/plan-clean-architecture.md`, fase 2. Rama: `arquitectura/clean-architecture`.

## Resumen

El proyecto ya avisa cuando un archivo rompe la matriz de dependencias, tiene pantallas de carga, error y «no encontrado», y cuenta con la carpeta `shared/` sobre la que se construyen los módulos de las fases 3 a 6. No cambia ninguna funcionalidad existente.

## Construido

### Límites entre capas

- `eslint-plugin-boundaries` 7.4.5 (dependencia de desarrollo nueva), configurado en `eslint.boundaries.mjs` con la matriz de la sección 5 de la skill.
- Cubre la estructura destino (`src/modules/<módulo>/<capa>`) y la heredada (`src/<capa>`).
- Está en modo **aviso**. Las reglas `no-restricted-imports` que ya existían siguen en modo error.
- `boundaries/no-unknown-files` avisa si aparece un archivo fuera de la estructura.

Se comprobó con archivos de prueba temporales que detecta: importación entre módulos sin pasar por su API pública, dominio que importa infraestructura (también con rutas relativas) y presentación que importa valores del dominio. La API pública de un módulo y `shared/kernel` pasan sin avisos.

**Línea base: 7 avisos**, todos de presentación importando valores del dominio (`LoginScreen`, `UploadPanel`, `ColombiaMap`, `MapView`, `SessionProvider`, `ConsoleShell`, `FiltersPanel`). Desaparecen al migrar cada módulo.

### Estados de la interfaz

| Archivo | Cubre |
|---|---|
| `src/app/(console)/loading.tsx` | Carga de las vistas de la consola |
| `src/app/(console)/error.tsx` | Error de una vista, conservando la navegación |
| `src/app/error.tsx` | Error fuera de la consola o en su layout |
| `src/app/global-error.tsx` | Fallo del layout raíz |
| `src/app/not-found.tsx` | Rutas inexistentes (responde 404) |

La pantalla de error no muestra el mensaje interno; solo el código `digest` cuando existe.

### `shared/`

| Pieza | Contenido |
|---|---|
| `shared/kernel/result.ts` | Tipo `Result`, `ok`, `fail` |
| `shared/lib/` | `csv`, `download-csv`, `utils` (antes en `src/lib/`) |
| `shared/ui/` | `StatusScreen`, `ErrorState`, `LoadingState`, `button` |
| `shared/infrastructure/env.ts` | Lectura de variables de entorno; `app/layout.tsx` ya no usa `process.env` |

## Decisiones tomadas

- `components/ui/button.tsx` no se usaba. Se **movió** a `shared/ui` en lugar de borrarlo, y `components.json` apunta a las rutas nuevas para que shadcn siga generando en el sitio correcto.
- `app/` puede importar `shared/infrastructure` (para `env`). La matriz de la skill no define esa columna.
- `env.ts` no declara `server-only` porque no contiene secretos. Cuando los haya, deberá declararlo.

## Verificación

- Tipos sin errores, lint con 0 errores y 7 avisos, 50 pruebas, build de producción.
- En el navegador, con el servidor local: página no encontrada (HTTP 404) y pantalla de error dentro de la consola, provocada con un fallo temporal que después se retiró.

Sin comprobar: `loading.tsx` (las vistas actuales son estáticas y no llegan a mostrarlo), `app/error.tsx` y `global-error.tsx`.

## Pendiente de fases posteriores

- Pasar las reglas de límites a error, módulo por módulo.
- Los componentes de `presentation/shared` se reubican cuando se migre el módulo que los usa.
- Clasificar `src/proxy.ts` en las reglas al crearlo (fase 3).

## Siguiente

Fase 3, módulo `identity`: sesión de demostración en cookie del servidor, verificación de actor y `proxy.ts`. No es autenticación real y quedará rotulado así.

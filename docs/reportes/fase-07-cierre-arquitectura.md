# Reporte · Fase 7 · Cierre de arquitectura

Plan: `docs/plan-clean-architecture.md`, fase 7. Rama: `main`.

## Resumen

La migración a Clean Architecture queda terminada (compuerta G0 del plan integral). No cambia nada de lo que ve el usuario.

## Hecho

- **Nombres:** 70 archivos pasaron a kebab-case con el rol como sufijo (`*.use-case`, `*.repository`, `*.repository.<tecnología>`, `*.view-model`, `*.action`).
- **Límites:** el lint pasó de aviso a error y se retiraron las reglas de las carpetas antiguas. El dominio, la aplicación y `shared/kernel` no pueden importar React, Next ni librerías de datos.
- **`server-only`:** añadido donde faltaba.
- **Alias:** `@/*` se reemplazó por `@/modules/*`, `@/shared/*` y `@/styles/*`.
- **`components.json`** y **`README.md`** actualizados.

## Lista de revisión (skill, sección 17)

| Punto | Estado |
|---|---|
| Dominio y aplicación sin framework ni SDK | Cumple, impuesto por lint |
| Páginas, layouts y actions sin reglas de negocio | Cumple |
| Casos de uso de una sola intención, con DTO o `Result` | Cumple |
| Cada action autentica y valida | Cumple. Entrar y salir de la demostración no exigen sesión previa |
| Nada de entidades ni modelos de persistencia en el cliente | Cumple, con la salvedad de abajo |
| `process.env` solo en infraestructura | Cumple |
| `server-only` en infraestructura y composición | Cumple, con una excepción |
| Módulos sin importar internos de otro | Cumple, impuesto por lint |
| Claves de caché con usuario | No aplica: no hay caché por usuario |
| `loading`, `error`, `not-found` | Cumple |
| Nombres según la sección 13 | Cumple |

**Excepción:** `dane-features.mjs` no declara `server-only` porque también lo ejecuta el script que genera las geometrías. Solo transforma cartografía pública.

**Salvedad:** en `territory`, los DTOs son alias de tipos del dominio. Son datos planos, pero si el dominio gana comportamiento habrá que separarlos.

## Verificación

- `pnpm check`: tipos, lint sin errores ni avisos, 96 pruebas y build.
- Violaciones introducidas a propósito (capa invertida, internos de otro módulo, React en el dominio, valor del dominio en presentación, archivo fuera de sitio): el lint falló en todas.
- En el navegador: cerrar sesión, redirección sin sesión, entrar, las tres pantallas y la descarga de auditoría.

## Estado en Git

Cambios **preparados, sin commit**. Mensaje sugerido:

```
refactor(fase-7): cierre de arquitectura, nombres y límites estrictos
```

## Siguiente

Etapa A del plan integral (sección 9.1): mapa y ficha sobre datos de ejemplo. Antes pide tres decisiones:

- **D02:** librería de mapa (mantener `react-simple-maps` o pasar a Leaflet, que nombra el Hito 1).
- **D03:** fórmula y unidad de la brecha.
- **D04:** umbrales de color (hoy 20 % y 35 %, sin confirmación institucional).

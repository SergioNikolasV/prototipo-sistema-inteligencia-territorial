# Plan de acoplamiento a la skill `nextjs-clean-architecture`

Fecha: 2026-12-04. Base: revisión estática del código (no se ejecutó build, lint ni typecheck: Node y pnpm no están disponibles y no existe `node_modules`).

## 1. Diagnóstico

### 1.1 Lista de revisión (sección 17 de la skill)

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 1 | Dominio/aplicación sin `next`, `react`, ORM ni SDK | Cumple | `src/domain`, `src/application` |
| 2 | `page`/`layout` sin reglas de negocio | Cumple | Todas las páginas solo orquestan |
| 3 | Casos de uso con una intención y DTO o `Result` | Parcial | Son pasamanos del repositorio; devuelven tipos de dominio; sin `Result` |
| 4 | Actions y handlers autentican y validan | No aplica | No existen. La sesión solo se controla en cliente (ver 1.3) |
| 5 | Ninguna entidad cruza al cliente | No cumple | No hay DTOs ni view models; los tipos de dominio llegan como props |
| 6 | `process.env` solo en infraestructura | No cumple (menor) | `src/app/layout.tsx:51` |
| 7 | `server-only` en infraestructura y composición | No cumple | Solo `composition/server.ts` |
| 8 | Módulos con `index.ts` público | No cumple | No hay módulos verticales |
| 9 | Claves de caché con usuario/tenant | No aplica | No hay caché |
| 10 | `loading`/`error`/`not-found` | No cumple | No existe ninguno |
| 11 | Convenciones de nombres | Parcial | Presentación en PascalCase; sin sufijos `*.use-case`; `*.mock-repository` en vez de `*.repository.mock` |

Resumen: 2 cumplen, 2 parciales, 5 no cumplen, 2 no aplican.

### 1.2 Otras secciones

| Sección | Desviación |
|---|---|
| 2 y 3 Estructura | Capas en la raíz de `src/` con más de 3 módulos; la skill pide módulos verticales. Puertos de repositorio en `application/ports` y no en `domain/repositories` |
| 5 Dependencias | 25 archivos de presentación importan dominio (varios importan valores y funciones, no solo tipos) |
| 6 Dominio | Modelo anémico; números y fechas guardados como texto formateado; `IndicatorTone` (color) en dominio |
| 9.6 Servidor/cliente | `EtlView`, `ExceptionModal`, `ColombiaMap` y `quality-export` importan composición de cliente; `TopBar` importa un caso de uso |
| 11 Errores | Sin errores tipados; `EtlView.processFile` no maneja rechazos |
| 16 Pruebas | No hay pruebas |
| 17 Herramientas | `no-restricted-imports` solo filtra alias `@/`: una ruta relativa lo evade. No restringe presentación→dominio ni presentación→aplicación |
| Registro de la skill | Está en `skills/SKILL-nextjs-clean-architecture.md`, sin seguimiento en git. Claude Code la descubre en `.claude/skills/<nombre>/SKILL.md` |

### 1.3 Riesgo de seguridad

`ConsoleShell` redirige a `/login` desde un `useEffect`, pero `(console)/layout.tsx` y las páginas cargan datos en servidor sin comprobar sesión. Con datos sintéticos el impacto es nulo; **antes de conectar una fuente real es bloqueante**. El rol elegido no limita ningún dato.

### 1.4 Defectos funcionales detectados

| Defecto | Dónde | Causa de arquitectura |
|---|---|---|
| El color del mapa puede contradecir la leyenda. Ej.: Cali (76001) sale "baja" con 32 % de brecha (la leyenda dice baja < 20 %) | `indicator.mock-repository.ts` | La regla de clasificación no existe en dominio |
| Índice global 84 %, pero la fórmula descrita en pantalla (40/35/25 sobre 92/98/88) da 93,1 % | `quality.data.ts`, `QualityView.tsx` | Regla escrita como texto, no calculada |
| El CSV de historial desalinea columnas (`99,8%` sin comillas) | `etl-export.ts` | Sin serializador CSV único |
| "Aplicar filtros (1)" sin tocar nada: el año cuenta como filtro activo | `FiltersPanel.tsx` | Regla de "filtro activo" en la UI |
| Año, hecho y programa no cambian los datos | `MapView.tsx` | No hay caso de uso que reciba filtros |
| El tipo de dataset elegido no se envía; el límite de 50 MB no se valida | `UploadPanel.tsx` | Comando incompleto, sin validación |

## 2. Arquitectura objetivo

```
src/
├── app/                          entrega: solo ruteo, + loading/error/not-found
├── modules/
│   ├── identity/                 sesión, rol, actor
│   ├── quality/                  fuentes, dimensiones, índice, auditoría
│   ├── etl/                      cargas, validación, historial
│   └── territory/                DIVIPOLA, indicadores, filtros, mapa
│       ├── domain/               reglas puras (p. ej. classify-breach)
│       ├── application/          casos de uso, DTOs, puertos
│       ├── infrastructure/       adaptadores mock y geo (server-only)
│       ├── presentation/         componentes, actions, schemas, view-models
│       ├── composition/          fábricas (server-only)
│       └── index.ts              API pública
├── shared/
│   ├── kernel/                   Result, errores base
│   ├── ui/                       shell GOV.CO, íconos, MetricCard, PageHeading
│   ├── infrastructure/           variables de entorno
│   └── lib/                      CSV, cn
└── proxy.ts                      redirección optimista
```

Cada módulo repite las capas mostradas en `territory`.

Dependencias: `app → presentation, composition`; `presentation → application (DTOs), composition`; `composition → application, infrastructure`; `infrastructure → application, domain`; `application → domain`.

El shell (`ConsoleShell`, `Sidebar`, `TopBar`) usa datos de `identity` y `territory`: en `shared/ui` queda solo lo visual y los datos entran por props desde `(console)/layout.tsx`.

## 3. Fases

Cada fase termina con `pnpm check` en verde y es un commit o PR independiente.

### Fase 0 · Línea base
1. Instalar Node 26.13.0 y pnpm 12.18.0; `pnpm install`; ejecutar `pnpm check` y anotar fallos previos.
2. Crear rama de trabajo.
3. Mover la skill a `.claude/skills/nextjs-clean-architecture/SKILL.md` y crear `CLAUDE.md` que referencie `@AGENTS.md`.
4. Antes de escribir código, leer las guías en `node_modules/next/dist/docs/` (lo exige `AGENTS.md`).

Listo cuando: build reproducible y la skill aparece disponible.

### Fase 1 · Defectos y red de pruebas
1. Añadir Vitest.
2. Dominio: `classifyBreach(uncoveredGap)`, cálculo del índice de calidad, regla de filtro activo, validación de archivo (extensión y tamaño). Con pruebas.
3. Serializador CSV único con escape (y neutralización de fórmulas).

Decisión previa: ¿el valor correcto del índice es 84 o la fórmula? ¿Los umbrales 20/35 son oficiales? (revisar `Hito_2.docx.pdf`).

### Fase 2 · Guardarraíles
1. `eslint-plugin-boundaries` con la matriz de la sección 5, en modo `warn`; pasa a `error` por módulo migrado.
2. Añadir `loading.tsx`, `error.tsx`, `not-found.tsx`, `global-error.tsx`.
3. Crear `shared/` (kernel con `Result`, ui, lib, infrastructure/env) y sacar `process.env` de `layout.tsx`.
4. `components/ui/button.tsx` no se importa desde ningún sitio: moverlo a `shared/ui` o eliminarlo.

### Fase 3 · Módulo `identity`
Sesión de demostración en cookie del servidor, `getActor()`, Server Actions de entrada y salida, `proxy.ts` optimista y verificación en `(console)/layout.tsx`, en cada caso de uso y en cada action. No es autenticación real y debe quedar rotulado así.

### Fase 4 · Módulo `quality` (piloto)
Es el más pequeño; la skill sugiere empezar por el que más cambia, así que si hay otro con trabajo inminente, conviene cambiar el orden.
- DTOs y view models; `KpiIndicator` deja de compartirse con `territory`.
- La exportación de auditoría pasa a Server Action; se elimina `quality.client.ts`.
- `"use client"` baja a los botones y la tabla.

### Fase 5 · Módulo `etl`
- Puertos asíncronos; comando `ProcessFile` con archivo, tamaño y tipo de dataset.
- Action: actor → esquema → caso de uso → resultado → revalidación.
- El log de validación se obtiene por action; se elimina `etl.client.ts` y `window.setTimeout` del adaptador.

### Fase 6 · Módulo `territory`
- Filtros en `searchParams` (reemplaza el bus de eventos `window`); el caso de uso los recibe.
- Búsqueda de municipios como utilidad de presentación.
- GeoJSON (~3 MB): generar el archivo normalizado en `public/geo/` al compilar y cargarlo desde la hoja cliente del mapa; se elimina `map.client.ts`. Alternativa: mantener la composición en cliente como excepción documentada.

### Fase 7 · Cierre
- `server-only` en toda infraestructura y composición (posible solo tras eliminar los tres `*.client.ts`).
- Borrar carpetas antiguas; lint de límites en `error`; ajustar alias en `tsconfig.json` y `components.json`.
- Renombrar a kebab-case con sufijos. En Windows, usar `git mv`.
- Actualizar `README.md` y ejecutar la lista de la sección 17.

## 4. Riesgos

| Riesgo | Mitigación |
|---|---|
| Regresión visual o de accesibilidad (GOV.CO, WCAG) | No tocar CSS ni marcado al mover; comparar capturas por fase |
| Mover archivos sin pruebas | Fase 1 primero |
| Datos reales sin autorización | Fase 3 antes de cualquier integración |
| Caché de datos por usuario | Al activar caché, incluir actor/rol en la clave |
| `next/font/google` requiere red al compilar | Verificar en la fase 0 |

## 5. Decisiones pendientes

1. ¿Migración completa a módulos verticales (recomendada) o solo corregir las violaciones sobre las capas actuales (fases 0 a 2 y los puntos 9.6)?
2. Sesión de demostración en cookie ahora, o esperar al proveedor real.
3. Estrategia del GeoJSON.
4. Valores correctos del índice y umbrales de brecha.

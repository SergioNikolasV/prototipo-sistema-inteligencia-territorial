# Reporte · Fase 0 · Línea base y entorno

| | |
|---|---|
| Plan | [`plan-clean-architecture.md`](../plan-clean-architecture.md), fase 0 |
| Fecha | 2026-12-06 |
| Rama | `arquitectura/clean-architecture` (local, sin publicar) |
| Resultado | **Cumplida.** `pnpm check` en verde (tipos, lint y build) |

## 1. Resumen

El equipo no tenía Node ni pnpm. Se instalaron las versiones que fija el repositorio, se midió el estado real del proyecto, se corrigieron los 3 errores de lint que impedían que `pnpm check` pasara, y se registró la skill de arquitectura para que Claude Code la use en este repositorio. No se movió ni renombró ningún archivo de `src/`.

## 2. Entregables del plan

| Paso del plan | Estado | Detalle |
|---|---|---|
| 1. Instalar Node 26.13.0 y pnpm 12.18.0; `pnpm install`; medir `pnpm check` | Hecho | Ver sección 3 y 4 |
| 2. Crear rama de trabajo | Hecho | `arquitectura/clean-architecture` |
| 3. Mover la skill a `.claude/skills/` y crear `CLAUDE.md` | Hecho | Ver sección 5 |
| 4. Leer las guías de Next antes de escribir código | Parcial | Se confirmó que existen en `node_modules/next/dist/docs/` (carpetas `01-app` a `04-community`). **No las leí**: los cambios de esta fase son de React puro y no usan APIs de Next. Deben leerse antes de la fase 3 (rutas, actions, `proxy.ts`) |

## 3. Entorno

| Elemento | Valor | Verificación |
|---|---|---|
| Node | 26.13.0 portátil, en `C:\Users\yulie\dev-tools\node-v26.13.0` | SHA-256 del zip coincide con `SHASUMS256.txt` oficial de nodejs.org (39,3 MB) |
| pnpm | 12.18.0 (el de `package.json`) | `pnpm --version` |
| Dependencias | 585 paquetes, `--frozen-lockfile` | `pnpm-lock.yaml` **no cambió** (`git status` limpio tras instalar) |
| Next / React / TS | 16.4.5 / 19.3.1 / 6.0.3 | Coinciden con la versión de referencia de la skill |

Para usarlo en tu propia terminal:

```powershell
. $env:USERPROFILE\dev-tools\env.ps1
pnpm check
```

Ese script solo afecta a la sesión actual y desactiva la telemetría anónima de Next.js. No se modificó el PATH del sistema.

Espacio ocupado: herramientas 616 MB, `node_modules` 522 MB, caché de pnpm 519 MB.

## 4. Línea base medida

| Comprobación | Antes | Después |
|---|---|---|
| `tsc --noEmit` | Pasa | Pasa |
| `eslint .` | **3 errores** | 0 |
| `next build` | Pasa (7 rutas estáticas; la fuente de Google se descarga bien) | Pasa |
| `pnpm check` | **Fallaba** (en el lint) | **Pasa** |

### Defectos previos corregidos

| Archivo | Regla | Causa | Corrección |
|---|---|---|---|
| `MapView.tsx` (2 errores) | `react-hooks/immutability` | `handleSelect` usaba `setSelectedCode` y `setMapInteracted` antes de declararlos | Se movieron las declaraciones de estado antes del `useCallback`. Sin cambio de lógica |
| `ColombiaMap.tsx` (1 error) | `react-hooks/set-state-in-effect` | Un efecto llamaba a `setState` para restablecer la vista | Se sustituyó por el patrón de "ajustar estado durante el render" que ya usa `MapView`. La actualización de `gestureScale` pasó al botón que origina el restablecimiento. Un efecto mínimo mantiene `viewRef` sincronizado |

### Verificación del cambio en el mapa

Con el servidor de desarrollo y el navegador integrado, en `/mapa`:

| Paso | Resultado |
|---|---|
| Zoom con la rueda, 3 veces | 164 % |
| Clic en el porcentaje | 100 % y `translate3d(0,0,0) scale(1)` |
| Segundo ciclo: acercar y restablecer | 118 % → 100 % |
| Consola | Sin errores |

## 5. Registro de la skill y guía del proyecto

| Archivo | Contenido |
|---|---|
| `.claude/skills/nextjs-clean-architecture/SKILL.md` | La skill, movida desde `skills/SKILL-nextjs-clean-architecture.md` sin cambios de contenido (32 401 bytes). La carpeta `skills/` ya no existe |
| `CLAUDE.md` | Importa `AGENTS.md` y apunta a la skill, a los dos planes, a los reportes y a la regla de privacidad |
| `docs/` | Los dos planes, el Hito 1 y este reporte |

## 6. No verificado

- Que Claude Code liste la skill de proyecto: se carga al abrir una sesión nueva en esta carpeta.
- El restablecimiento del mapa con gestos táctiles; solo se probaron rueda y botón.
- No existen aún pruebas automáticas (llegan en la fase 1 del plan integral).

## 7. Riesgos y observaciones

| Observación | Impacto | Sugerencia |
|---|---|---|
| El proyecto está dentro de OneDrive (`Escritorio`). `node_modules` (522 MB, decenas de miles de archivos) y `.next` se sincronizarían | Sincronización lenta y posibles conflictos con los enlaces de pnpm | Mover el proyecto fuera de OneDrive o excluir `node_modules` y `.next` de la sincronización. No lo hice sin tu autorización |
| `pnpm` avisa de scripts de instalación no autorizados (`allow-scripts`) | Solo informativo; funciona | Revisar si se quiere fijar una política |
| `next dev` envía telemetría anónima si no se desactiva | Privacidad | Usar `env.ps1` o `NEXT_TELEMETRY_DISABLED=1` |
| `AGENTS.md` pide leer las guías de Next antes de programar | Riesgo de usar APIs obsoletas | Leerlas al iniciar la fase 3 |

## 8. Cierre

- [x] `pnpm check` en verde.
- [x] Rama de trabajo creada.
- [x] Skill registrada y `CLAUDE.md` creado.
- [x] Línea base documentada.

Siguiente: **fase 1 del plan de arquitectura** (defectos y red de pruebas). Quedan pendientes de tu confirmación dos valores que esa fase codifica: los umbrales de brecha (20 % y 35 %) y el valor del índice de calidad.

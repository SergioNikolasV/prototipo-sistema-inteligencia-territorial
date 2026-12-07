# RNI · Sistema de Inteligencia Territorial (prototipo)

Prototipo de análisis agregado de brechas territoriales. **Todos los datos son sintéticos** y la sesión es de demostración: no autentica a nadie. No cargues información personal real.

## Arranque

Requisitos: Node `>=20.9` (el repo fija `26.13.0` en `.mise.toml`) y pnpm `12.18.0`.

```bash
pnpm install
pnpm dev          # http://localhost:3000 → /login
pnpm check        # tipos + lint + pruebas + build
```

`pnpm dev` y `pnpm build` generan antes las geometrías del mapa en `public/geo/` (no se versionan). Si arrancas Next directamente, ejecuta primero `pnpm build:geo`.

## Stack

Next.js 16.4.5 (App Router, Turbopack) · React 19 · TypeScript 6 · Tailwind CSS 4 · react-simple-maps · Vitest · ESLint 9.

## Arquitectura

Clean Architecture por módulos verticales. La guía es `.claude/skills/nextjs-clean-architecture/SKILL.md`.

```
src/
├── app/                  Solo rutas: /login, /mapa, /etl, /calidad
├── modules/
│   ├── identity/         Sesión de demostración y actor
│   ├── territory/        DIVIPOLA, indicadores, filtros y mapa
│   ├── etl/              Carga de archivos, historial y validación
│   └── quality/          Índice de calidad y auditoría
│       ├── domain/         Reglas puras
│       ├── application/    Casos de uso, DTOs y puertos
│       ├── infrastructure/ Adaptadores (hoy, datos de ejemplo)
│       ├── composition/    Une casos de uso con adaptadores
│       └── presentation/   Componentes, Server Actions, schemas, view models
├── shared/               kernel (Result), ui, lib, infrastructure
├── styles/               CSS (globals.css define el orden de cascada)
└── proxy.ts              Redirección optimista; no es la autorización
```

(Cada módulo repite las cinco capas.)

**Dependencias** (las impone `eslint.boundaries.mjs`):

- `app` → `presentation`, `composition`
- `presentation` → `application`, `composition` (del dominio, solo tipos)
- `composition` → `application`, `infrastructure`
- `infrastructure` → `application`, `domain`
- `application` → `domain`
- Entre módulos, solo por su `index.ts`.

## Nombres de archivo

kebab-case con el rol como sufijo: `*.use-case`, `*.repository` (puerto), `*.repository.<tecnología>` (implementación), `*.dto`, `*.schema`, `*.view-model`, `*.action`.

## Cómo conectar una fuente real

1. Crear el adaptador, por ejemplo `src/modules/etl/infrastructure/etl.repository.postgres.ts`, que implemente el puerto `EtlRepository`.
2. Cambiarlo en `src/modules/etl/composition/index.ts`.
3. Dominio, casos de uso e interfaz no cambian.

Antes hay que implementar autenticación y permisos reales: ver las etapas E y F en `docs/plan-full-project.md`.

## Documentación

- `docs/plan-clean-architecture.md` y `docs/plan-full-project.md`: planes de trabajo.
- `docs/reportes/`: un reporte por fase.

## Limitaciones conocidas

- Año, hecho victimizante y programa no cambian las cifras; departamento y municipio solo cambian qué municipio se enfoca.
- El procesamiento de archivos es simulado y su historial se pierde al reiniciar el servidor.
- Los roles de demostración no limitan ningún dato.

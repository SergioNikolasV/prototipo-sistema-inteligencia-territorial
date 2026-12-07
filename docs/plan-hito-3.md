# Plan para el Hito 3: backend, base de datos y acceso

| | |
|---|---|
| Fecha | 2026-12-07 · entrega prevista: 2026-12-10 |
| Estado | **Propuesta pendiente de aprobación.** No hay código nuevo |
| Base | [`analisis-hito-2.md`](analisis-hito-2.md), [`plan-full-project.md`](plan-full-project.md), skill `nextjs-clean-architecture` |
| Falta | Rúbrica del Hito 3: el alcance de la sección 1 es un supuesto |

Si se aprueba, reemplaza para esta entrega el orden «base de datos y login al final».

## 1. Alcance en tres días

Los 24 criterios completos no caben. Se propone **un recorrido completo y real**: ingresar → cargar CSV → validar → guardar → ver brecha en el mapa y la ficha.

| Entra | Si sobra tiempo | No entra |
|---|---|---|
| Carga CSV con columnas, DIVIPOLA y rechazo de datos personales | XLSX | Sincronización (HU-12) |
| Historial y errores por fila | PostGIS con geometrías | Alertas (HU-09) |
| Brecha calculada; filtros efectivos | Descarga PDF | Vistas guardadas (HU-11) |
| Ficha municipal | Calidad por campo | Comparación (HU-13), ML (HU-14) |
| Calidad calculada desde las cargas | | Biblioteca de componentes |
| Login con JWT y tres roles | | |
| Pruebas del backend y de extremo a extremo básica | | |

## 2. Repositorio

**Recomendación: el mismo repositorio**, con el backend en `backend/`.

- Un solo clon y una sola URL de entrega (la que ya cita el Hito 2).
- El contrato, el backend y la interfaz cambian en el mismo commit.
- Separarlo después es posible sin perder historia.

Cuidados: el repositorio es **público**, así que ninguna clave ni cadena de conexión se confirma (`.env` ignorado, `.env.example` sin valores); ESLint y TypeScript deben ignorar `backend/`.

## 3. Arquitectura

```
Navegador → Next.js (interfaz y BFF) → FastAPI → PostgreSQL
```

El navegador nunca llama a FastAPI: sin CORS y con el token fuera de JavaScript. Brecha, calidad, privacidad y DIVIPOLA se calculan **solo en el backend**.

```
backend/
├── pyproject.toml
├── migrations/
├── app/
│   ├── main.py                    arma la aplicación
│   ├── shared/{kernel,infrastructure}/
│   └── modules/{identity,etl,territory,quality}/
│       ├── domain/                reglas puras, sin FastAPI, SQLAlchemy ni Pydantic
│       ├── application/           casos de uso y puertos
│       ├── infrastructure/        repositorios SQLAlchemy, lectura de archivos, JWT
│       ├── api/                   rutas y esquemas Pydantic, sin reglas
│       └── composition.py
└── tests/
contracts/                         plantillas CSV y OpenAPI
```

| Next.js (skill) | FastAPI |
|---|---|
| `presentation` (actions, esquemas) | `api` |
| `application`, `domain`, `infrastructure`, `composition` | Los mismos |
| `eslint-plugin-boundaries` | `import-linter` |
| Vitest | pytest |

Herramientas: SQLAlchemy 2, Alembic, PyJWT, Argon2.

### Qué cambia en la interfaz

- Los mocks se reemplazan por `*.repository.http.ts` y se cambia `composition`.
- **Antes**, ajustar puertos y DTOs: hoy entregan texto ya formateado (`"28,4%"`, `"24.680"`). Deben entregar números y el formato pasa a los view models.
- La subida debe enviar el archivo (hoy solo nombre y peso), mediante un route handler.
- `identity` gana un puerto de autenticación; la cookie `HttpOnly` guarda el token.

## 4. Contratos de datos

CSV UTF-8, separado por comas, sin separadores de miles. **Solo se aceptan las columnas listadas**: cualquier otra rechaza el archivo. Esa lista cerrada es la principal defensa contra datos personales.

Programas: `AYUDA_HUMANITARIA`, `EDUCACION`, `VIVIENDA`, `REPARACION`. Reemplazan la lista actual del desplegable.
Hechos: `DESPLAZAMIENTO_FORZADO`, `HOMICIDIO`, `DESAPARICION_FORZADA`, `CONFINAMIENTO`.

### 4.1 `poblacion_victima.csv` · una fila por municipio, año y hecho

| Columna | Tipo | Regla |
|---|---|---|
| `codigo_divipola` | texto de 5 dígitos | Puede ir vacío si municipio y departamento identifican uno solo |
| `departamento`, `municipio` | texto | Para homologar |
| `anio` | entero | 2023 a 2025 |
| `fecha_corte` | AAAA-MM-DD | |
| `hecho_victimizante` | código | Del catálogo |
| `personas_caracterizadas` | entero ≥ 0 | |
| `necesidad_ayuda_humanitaria` | entero ≥ 0 | ≤ personas caracterizadas |
| `necesidad_educacion` | entero ≥ 0 | ≤ personas caracterizadas |
| `necesidad_vivienda` | entero ≥ 0 | ≤ personas caracterizadas |
| `necesidad_reparacion` | entero ≥ 0 | ≤ personas caracterizadas |

```csv
codigo_divipola,departamento,municipio,anio,fecha_corte,hecho_victimizante,personas_caracterizadas,necesidad_ayuda_humanitaria,necesidad_educacion,necesidad_vivienda,necesidad_reparacion
05001,Antioquia,Medellín,2025,2025-09-30,DESPLAZAMIENTO_FORZADO,1200,400,300,650,900
```

Las necesidades van en columnas porque una persona puede necesitar varios programas; así el total de personas no se cuenta cuatro veces.

### 4.2 `oferta_institucional.csv` · una fila por municipio, año, hecho y programa

| Columna | Tipo | Regla |
|---|---|---|
| `codigo_divipola`, `departamento`, `municipio` | | Igual que arriba |
| `anio`, `fecha_corte`, `hecho_victimizante` | | Igual que arriba |
| `programa` | código | Del catálogo |
| `cupos_asignados` | entero ≥ 0 | Un cupo atiende a una persona |
| `recursos_asignados_cop` | entero ≥ 0 | Pesos |
| `recursos_ejecutados_cop` | entero ≥ 0 | ≤ recursos asignados |

```csv
codigo_divipola,departamento,municipio,anio,fecha_corte,hecho_victimizante,programa,cupos_asignados,recursos_asignados_cop,recursos_ejecutados_cop
05001,Antioquia,Medellín,2025,2025-09-30,DESPLAZAMIENTO_FORZADO,VIVIENDA,420,8100000000,6300000000
```

**Supuesto por confirmar:** la oferta se informa por hecho victimizante. Sin eso, el filtro por hecho no puede recalcular la brecha.

### 4.3 Brecha

- Sin cubrir (por fila) = `max(0, necesidad − cupos)`.
- Brecha de cualquier filtro = suma de sin cubrir ÷ suma de necesidad × 100. El excedente de un programa no oculta el déficit de otro.
- Sin necesidad o sin oferta cargada = «sin dato», nunca 0 %.
- Los recursos se muestran aparte; no entran en la brecha.
- Niveles: alta > 35 %, media 20 a 35 %, baja < 20 %.

## 5. Ficha municipal (propuesta)

Ruta `/mapa/municipio/[codigo]`, a dos clics desde el mapa.

| Bloque | Contenido |
|---|---|
| Encabezado | Municipio, departamento, DIVIPOLA, año, fecha de corte y fuente |
| Resumen | Personas caracterizadas · brecha y nivel · cupos frente a necesidad · recursos asignados y % ejecutado |
| Por programa | Necesidad, cupos, sin cubrir, brecha, nivel y recursos |
| Por hecho | Personas y brecha |
| Evolución | Brecha anual 2023–2025 |
| Contexto | Brecha del municipio frente a departamento y nación |
| Acciones | Descargar CSV · imprimir o guardar como PDF |

La evolución es anual porque los datos lo son. Cambia la serie mensual del Hito 2 y debe explicarse en el informe.

## 6. Datos y API

| Tabla | Nota |
|---|---|
| `usuario` | Con hash de contraseña, rol y estado |
| `departamento`, `municipio` | Catálogo DIVIPOLA |
| `poblacion_victima`, `necesidad_programa`, `oferta_programa` | Datos cargados, con la carga de origen |
| `indicador_territorial`, `serie_brecha` | **Vistas** calculadas: no pueden quedar desactualizadas |
| `carga_etl`, `excepcion_etl` | La excepción guarda fila, columna y regla, nunca el valor |
| `fuente_datos`, `dimension_calidad` | Calidad por carga |

Se conservan los nombres del Hito 2 y se documentan los cambios. Recargar la misma clave reemplaza, dentro de una sola transacción.

| Endpoint (`/api/v1`) | Rol |
|---|---|
| `POST /auth/login`, `GET /auth/me` | Todos |
| `POST /etl/loads` | Administrador |
| `GET /etl/loads`, `GET /etl/loads/{id}/exceptions` | Administrador, Analista |
| `GET /indicators`, `GET /municipalities/{code}/profile`, `GET /quality` | Todos |
| `GET /health` | Público |

## 7. Cronograma

| Día | Trabajo | Listo cuando |
|---|---|---|
| **Lun 7** | Herramientas y base; esqueleto; migraciones; DIVIPOLA; plantillas; reglas de brecha, privacidad y homologación con pruebas | pytest en verde y `/health` responde |
| **Mar 8** | Carga y guardado; indicadores y ficha; login y roles | La API devuelve la brecha de un CSV cargado |
| **Mié 9** | Conectar interfaz: ETL, mapa, ficha, calidad, login. Datos sintéticos de varios municipios | Recorrido completo en el navegador |
| **Jue 10** | Solo correcciones, prueba de extremo a extremo, textos honestos, A+ al 200 %, informe y fe de erratas | `pnpm check` y pytest en verde |

Si el miércoles al mediodía no está conectada la carga con el mapa, se recortan calidad calculada y ficha por hecho.

Para trabajar en paralelo, fijar los contratos el lunes y dividir en: backend, interfaz, datos y pruebas, informe.

## 8. Requisitos de arranque

En el equipo **no hay Python, PostgreSQL ni Docker**.

| Necesidad | Propuesta |
|---|---|
| Python | `uv` y Python 3.12, sin permisos de administrador |
| Base de datos | PostgreSQL gestionado con PostGIS (Neon o Supabase, plan gratuito). Evita instalar Docker. La cuenta la crea el equipo y la cadena de conexión va solo en `backend/.env` |
| Datos | Solo sintéticos y agregados |
| Despliegue | Local, salvo que la rúbrica pida una URL |

## 9. Riesgos

| Riesgo | Mitigación |
|---|---|
| La rúbrica pide algo distinto | Conseguirla hoy |
| La cuenta de base de datos se demora | Avanzar dominio y casos de uso con repositorios en memoria |
| Integración tardía | Conectar un endpoint de punta a punta el martes |
| Sin red el día de la sustentación | Datos semilla y video de respaldo del recorrido |

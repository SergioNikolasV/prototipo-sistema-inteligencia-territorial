# Plan integral de desarrollo · Sistema de Inteligencia Territorial (RNI)

| | |
|---|---|
| Fecha | 2026-12-04 |
| Fuente principal | `docs/Hito 1.docx` (requerimientos iniciales; **manda** en caso de conflicto) |
| Fuentes de apoyo | `Hito_2.docx.pdf` (prototipo, usabilidad, modelo de datos), código actual, skill `nextjs-clean-architecture` |
| Documento previo | [`plan-clean-architecture.md`](plan-clean-architecture.md) |
| Punto de partida | Arquitectura completada según el documento previo (compuerta G0) |
| Meta | Proyecto funcional: MVP (HU-01 a HU-08), luego HU-09 a HU-13. HU-14 fuera de Fase 1 |
| Orden de trabajo | Sección 9.1: la base de datos y el login real van al final |

Lo marcado como **(propuesta)** no está definido en los hitos y requiere aprobación.

## Índice

1. Contexto y alineación estratégica
2. Usuarios, roles y proceso
3. Requerimientos y estado actual
4. Decisiones y contradicciones por resolver
5. Arquitectura de la solución
6. Modelo de datos
7. Contratos de API
8. Reglas de negocio
9. Hoja de ruta por fases
10. Requerimientos no funcionales, privacidad y seguridad
11. Calidad: pruebas, DoR, DoD y CI
12. Indicadores de éxito
13. Riesgos y supuestos
14. Arranque del desarrollo
15. Anexos: trazabilidad y backlog de usabilidad

---

## 1. Contexto y alineación estratégica

### 1.1 Qué es
Capa analítica complementaria a Vivanto y al tablero POSI de la Unidad para las Víctimas. Integra, estandariza, analiza y visualiza **información estadística agregada** para identificar brechas territoriales y focalizar la oferta institucional.

**Resultado principal:** reducir en 65 % el tiempo técnico y operativo para identificar brechas y focalizar la oferta.

### 1.2 Frontera del producto

| Dentro | Fuera |
|---|---|
| Datos agregados municipales y departamentales de fuentes autorizadas | Sustituir Vivanto o POSI |
| Ingesta CSV/Excel (y API en sincronización) | Gestionar expedientes de víctimas |
| Calidad, brechas, mapa, alertas, reportes | Escribir en sistemas transaccionales |
| | Datos personales identificables |
| | Predicción con ML (HU-14, Fase 2) |

### 1.3 Marco estratégico (Hito 1, sección I)

| Marco | Contenido | Consecuencia para el desarrollo |
|---|---|---|
| Porter 5+1 | Riesgo de islas de información; proveedores con esquemas heterogéneos; usuarios que exigen inmediatez y cifras sin discrepancias; sustituto: Excel y correo; complementos: DIVIPOLA, PostGIS, Leaflet | Contratos de datos versionados; una sola fuente de cálculo; software abierto |
| Cadena de valor | Apoyo: COBIT 2019, Ley 1581, nube con respaldo, capacitación. Primarias: entrada, ETL y GIS, salida, socialización, servicio | Incluir soporte de errores, capacitación y demos |
| SAM | Vía de potencial tecnológico: TI desacoplada de lo transaccional impulsa el rediseño del proceso | Backend y base propios |
| Capacidades (TOGAF) | Estratégicas: focalización, gobierno de calidad. Core: ingesta, GIS, analítica, alerta temprana. Soporte: RBAC/JWT, mantenimiento ETL y base espacial | Definen los módulos (sección 5) |
| COBIT | EDM01 (valor medible), APO12 (riesgo: descarte de PII), BAI03 (trazabilidad requisito–objetivo) | KPIs instrumentados; matriz de trazabilidad viva |
| SDLC | Design Thinking + Lean Startup + Scrum; sprints de 2 semanas; MoSCoW; INVEST. Se descarta cascada | Sección 9 |

### 1.4 Árbol de oportunidades

| Oportunidad | Dolor | Soluciones | HU |
|---|---|---|---|
| O1 Depuración manual | 12–16 h por informe | ETL con reglas; catálogo maestro DIVIPOLA | 01, 07 |
| O2 Confiabilidad de fuentes | Sin estándar de calidad | Métricas automáticas; sello de actualización y rezago | 03, 12 |
| O3 Sin vista geográfica necesidad–oferta | Excel y mapas estáticos | Coropletas y calor; ficha municipal con tendencia | 02, 06, 11, 13 |
| O4 Detección tardía | Informes Word obsoletos | Alertas en 2 niveles; reportes PDF/XLSX en un clic | 09, 10, 14 |
| Transversal | Riesgo legal, acceso, barreras | Descarte de PII, JWT/RBAC, WCAG | 04, 05, 08 |

Pendientes que vienen del árbol y las capacidades, sin criterio de aceptación propio: **mapa de calor** y **sello de rezago de la fuente**. Se incluyen en las fases 4 y 5 (propuesta).

---

## 2. Usuarios, roles y proceso

### 2.1 Arquetipos

| Persona | Necesita | Dolor |
|---|---|---|
| Carlos · Administrador de TI/Datos | Pipelines estables, 99,5 % de disponibilidad, RBAC, cero datos personales | Archivos corruptos, filtraciones, sin logs centralizados |
| Sonia · Analista Territorial | Consolidar en minutos, cruzar oferta y brecha, reportes confiables | 12–16 h en Excel, archivos pesados, mapas difíciles |
| Dr. Ricardo · Directivo | Cifras consolidadas y alertas para asignar presupuesto | Informes estáticos, cifras discrepantes |

### 2.2 Gobierno (RACI)

| Rol | Cargar | Validar calidad | Analizar | Decidir |
|---|---|---|---|---|
| Administrador del Sistema | R/A | R | I | I |
| Analista Territorial | C | A | R | C |
| Directivo | I | I | C | R/A |
| Entidades proveedoras | R | C | I | I |

### 2.3 Matriz de permisos (propuesta derivada del RACI)

| Función | Administrador | Analista | Directivo |
|---|---|---|---|
| Cargar, reintentar y descartar ETL | Sí | No | No |
| Ver historial y logs ETL | Sí | Lectura | No |
| Ver calidad de datos | Sí | Sí | Lectura |
| Mapa, fichas y brechas | Sí | Sí | Sí |
| Exportar PDF/Excel | Sí | Sí | Sí |
| Guardar y compartir vistas | Sí | Sí | Sí |
| Gestionar alertas | No | Sí | Sí |
| Usuarios, reglas, programación | Sí | No | No |

Las historias nombran además "Analista de Calidad", "Oficial de Seguridad" y "Oficial de Protección de Datos": se tratan como responsabilidades, no como roles nuevos (propuesta). Las entidades proveedoras no tienen cuenta en el MVP (propuesta).

### 2.4 Recorrido y proceso

| Fase (CJM) | As-Is | To-Be |
|---|---|---|
| Recolección | Descargas y correos | Carga central con validación inmediata |
| Limpieza | **Cuello crítico**: 12–16 h | Homologación DIVIPOLA y calidad en segundos |
| Análisis | Cruces con BUSCARV, mapas estáticos (cuellos medio y alto) | Mapa con filtros por departamento, municipio, año y hecho |
| Reporte | Word y capturas | PDF/Excel en un clic y alertas |

### 2.5 BPMN To-Be → software

| Subproceso | Módulo | HU | Fase |
|---|---|---|---|
| 1.0 Ingesta de fuentes (manual o programada) | etl | 01, 12 | 3, 9 |
| 2.0 Validación y estandarización ETL | etl | 01 | 3 |
| 3.0 Descarte de datos personales | etl (privacidad) | 05 | 3 |
| 4.0 ¿Supera la validación? | etl | 01, 07 | 3 |
| 5.0 Gestión de excepción y notificación al administrador | etl | 07 | 3 |
| 6.0 Almacenamiento espacial | etl, territory | 01 | 3 |
| 7.0 Métricas de calidad | quality | 03 | 4 |
| 8.0 Motor de alertas | alerts | 09 | 8 |
| 9.0 Publicación de vistas | territory | 02, 06 | 5 |
| 10.0 Exploración y análisis | territory | 02, 06, 11 | 5, 7 |
| 11.0 Gestión de alertas | alerts | 09 | 8 |
| 12.0 Comparación temporal | territory | 13 | 10 |
| 13.0 Generación y exportación de reportes | reports | 10 | 7 |

El diagrama ubica el descarte (3.0) después de la validación (2.0). Se recomienda **detectar PII en la lectura, antes de persistir o registrar cualquier fila** (propuesta).

---

## 3. Requerimientos y estado actual

Estimación del Hito 1 (puntos relativos preliminares): MVP 55 SP, Should 21 SP, Could 5 SP; total 81 SP.

Estados: **Hecho** (en interfaz, con datos fijos) · **Parcial** · **Simulado** · **Pendiente** · **Sin medir**.

### 3.1 MVP (Must Have)

| ID | Criterio de aceptación (Hito 1) | Estado | Prueba de aceptación |
|---|---|---|---|
| **HU-01** Carga CSV/Excel · 8 SP | 1. Valida columnas obligatorias | Pendiente (solo extensión) | Archivo sin una columna se rechaza e indica cuál |
| | 2. Homologa DIVIPOLA automáticamente | Simulado | Muestra con nombres variantes resuelve a códigos de 5 dígitos; ambiguos se reportan |
| | 3. Resumen de procesados y rechazados | Simulado (cifras fijas) | procesados = exitosos + rechazados, contra archivo conocido |
| **HU-02** Mapa coroplético · 8 SP | 1. Filtros departamento, municipio, año, hecho | Parcial (año y hecho sin efecto) | Cada filtro cambia colores y cifras de forma verificable |
| | 2. Carga < 2 s | Sin medir | Medición en entorno de referencia |
| | 3. Leyenda por rango del indicador | Parcial (color puede contradecir rango) | Color de cada municipio coincide con la leyenda |
| **HU-03** Calidad · 5 SP | 1. Porcentaje global por fuente | Simulado | Coincide con el cálculo sobre la carga |
| | 2. Identifica campos con nulos o errores | Pendiente | Detalle por campo con conteos |
| | 3. Fecha del último procesamiento | Simulado | Cambia tras una carga |
| **HU-04** JWT y RBAC · 5 SP | 1. Credenciales cifradas y TLS 1.3 | Pendiente | Hash en base; escaneo TLS |
| | 2. Expiración por inactividad | Pendiente | Sesión inactiva deja de servir en servidor |
| | 3. Bloqueo de vistas por rol | Pendiente | Prueba negativa por cada rol y ruta, también por URL directa |
| **HU-05** Descarte de PII · 8 SP | 1. Rechaza registros con identificadores | Simulado | Archivo con cédula, NUI o nombres no deja rastro |
| | 2. Solo almacenamiento agregado | Pendiente (no hay almacenamiento) | Auditoría del esquema y de los logs: cero PII |
| | 3. Log de auditoría de anonimización | Simulado | Cada descarte registrado sin el valor descartado |
| **HU-06** Brecha necesidad–oferta · 8 SP | 1. Cálculo automatizado del índice | Pendiente (valores sintéticos) | Casos de referencia calculados a mano |
| | 2. Comparativo visual necesidad vs. oferta | Hecho (datos fijos) | Gráfico responde a datos y filtros |
| | 3. Filtro por hecho o programa | Pendiente | Recalcula brecha |
| **HU-07** Fallas y logs ETL · 5 SP | 1. Notificación inmediata de archivos corruptos | Pendiente | Corpus de archivos dañados produce aviso con causa |
| | 2. Registro central con origen | Simulado | Excepción consultable con carga, regla, columna y fila |
| | 3. Reintento o descarte controlado | Pendiente | Reintento idempotente; descarte auditado |
| **HU-08** Accesibilidad · 8 SP | 1. Contraste optimizado | Hecho (reverificar) | axe-core y revisión manual en ambos modos |
| | 2. Teclado en mapas y paneles | Parcial (modal sin foco; >1000 tabulaciones) | Recorrido completo sin ratón |
| | 3. Lectores de pantalla | Pendiente | Prueba con NVDA sobre flujos críticos |

Resumen de los 24 criterios: 2 hechos, 3 parciales, 7 simulados, 1 sin medir, 11 pendientes. El Hito 2 reporta 12 completos "en la interfaz"; esta revisión es más estricta porque contrasta el texto del Hito 1 con el comportamiento del código.

### 3.2 Incrementos posteriores

| ID | Criterios de aceptación | Estado |
|---|---|---|
| **HU-09** Alertas (Should, 5 SP) | Niveles Atención y Revisión Prioritaria; motivo técnico; marcar revisada o en gestión | Pendiente (campana estática) |
| **HU-10** Exportación (Should, 5 SP) | PDF con mapa, tabla y logo; Excel con metadatos y fuente; descarga < 3 s | Parcial (solo CSV) |
| **HU-11** Filtros guardados (Should, 3 SP) | Enlaces con parámetros; vistas en el perfil; exportar configuración | Pendiente |
| **HU-12** Sincronización (Should, 8 SP) | Cron nocturno; estado por correo; versionado de datasets | Pendiente |
| **HU-13** Comparación temporal (Could, 5 SP) | Líneas multivariable de dos municipios en un rango; CSV; variación interanual | Pendiente |
| **HU-14** Predicción ML (Won't) | Diferida; requiere validación metodológica y series suficientes | Sin incremento en Fase 1 |

---

## 4. Decisiones y contradicciones por resolver

| ID | Tema | Situación | Recomendación | Bloquea |
|---|---|---|---|---|
| D01 | Backend | Hito 1 define FastAPI + PostgreSQL/PostGIS; el código es solo Next.js con mocks | Respetar el Hito 1; Next.js como interfaz y BFF | Fase 1 |
| D02 | Mapa | Hito 1 nombra Leaflet (el proveedor de mapas quedó negociable); el prototipo usa `react-simple-maps` | Prueba técnica de Leaflet frente al actual, midiendo < 2 s y teclado | Fase 5 |
| D03 | Fórmula y unidad de brecha | El Hito 1 la deja "por acordar" | Ver 8.1 | Fase 5 |
| D04 | Umbrales de color | Alta > 35 %, media 20–35 %, baja < 20 %: solo en el prototipo | Confirmar y volver configurables | Fase 5 |
| D05 | Índice de calidad | 40/35/25 sobre 92/98/88 da 93,1 %; se muestra 84 % | Calcularlo siempre; 84 % era dato sintético | Fase 4 |
| D06 | Niveles de alerta | HU-09 dice 2; la matriz de trazabilidad dice 4 | 2 niveles (criterio de aceptación y árbol de oportunidades) | Fase 8 |
| D07 | Definición estadística de atipicidad | No definida | Ver 8.4 | Fase 8 |
| D08 | PII: rechazar fila o eliminar columna | HU-05 dice rechazar registros; el resto habla de descartar campos | Columna identificadora: rechazar el archivo. Valor detectado en texto: rechazar el registro | Fase 3 |
| D09 | Contratos de datos | Columnas obligatorias sin definir | Una plantilla versionada por tipo de dataset | Fase 3 |
| D10 | Expiración de sesión | "Inactividad prolongada" sin valor | 30 minutos, configurable | Fase 2 |
| D11 | Despliegue | Nube con respaldo diario; proveedor abierto | Contenedores; elegir proveedor con TLS 1.3 y cifrado AES-256 | Fase 6 |
| D12 | Acceso a fuentes y API | Sin autorizaciones confirmadas | Desarrollar con muestras sintéticas hasta tener autorización | Fases 3 y 9 |

El Hito 1 declara que no hubo validación con funcionarios: fuentes, reglas y criterios deben confirmarse antes de construir. Las decisiones D03–D09 forman parte de esa validación.

---

## 5. Arquitectura de la solución

```
Navegador
   │ HTTPS (TLS 1.3)
Next.js 16 · interfaz y BFF (Clean Architecture, módulos verticales)
   │ HTTP/JSON + JWT (solo servidor a servidor)
FastAPI · reglas de negocio, ETL, calidad, brechas, alertas, reportes
   │
PostgreSQL + PostGIS          Worker programado (sincronización, alertas)
```

**Regla de oro:** brecha, calidad, alertas y privacidad se calculan **solo en el backend**. Next.js valida forma, presenta y traduce errores.

### 5.1 Repositorio (propuesta)

```
/                          frontend actual (árbol de la skill)
├── src/app/
├── src/modules/{identity,etl,quality,territory,alerts,reports}/
├── src/shared/
├── backend/
│   ├── app/modules/<módulo>/{domain,application,infrastructure,api}/
│   ├── app/shared/
│   ├── migrations/
│   └── tests/
├── contracts/             OpenAPI y plantillas de datasets
├── docker-compose.yml     PostGIS, API, worker
└── docs/
```

| Módulo | Responsabilidad | HU |
|---|---|---|
| identity | Usuarios, sesión, roles, actor | 04 |
| etl | Ingesta, validación, privacidad, homologación, logs, sincronización | 01, 05, 07, 12 |
| quality | Dimensiones, índice, procedencia | 03 |
| territory | DIVIPOLA, geometrías, indicadores, brechas, filtros, mapa, comparación | 02, 06, 11, 13 |
| alerts | Reglas, disparo, seguimiento | 09 |
| reports | Fichas PDF, Excel, CSV | 10 |

HU-08 es transversal y vive en `shared/ui` y en cada presentación.

### 5.2 Integración con la skill
- Adaptadores HTTP en `modules/<m>/infrastructure/gateways`, con `server-only`; sustituyen a los mocks, que quedan para pruebas.
- Escrituras por Server Actions: actor → validación → caso de uso → resultado → revalidación.
- Descargas y exportaciones por `route.ts` autenticado.
- Toda caché de datos autorizados incluye el rol en la clave.
- Antes de programar Next.js, leer `node_modules/next/dist/docs/` (`AGENTS.md`).

### 5.3 Ajustes al plan de arquitectura
- La sesión de demostración de su fase 3 es solo una costura; aquí la reemplaza la autenticación real.
- Se añaden los módulos `alerts` y `reports`.
- El GeoJSON estático es transitorio; la fuente maestra de geometrías pasa a PostGIS y se publica simplificada y versionada.

---

## 6. Modelo de datos

### 6.1 Base: 9 tablas (Hito 2, figura 11)

| Tabla | Atributos |
|---|---|
| USUARIO | id_usuario, nombre, correo, rol |
| DEPARTAMENTO | codigo_divipola char(2), nombre, geometria |
| MUNICIPIO | codigo_divipola char(5), codigo_dpto, nombre, geometria |
| INDICADOR_TERRITORIAL | id, codigo_municipio, anio, hecho_victimizante, programa_atencion, victimas_caracterizadas, oferta_asignada, brecha_no_cubierta, nivel_brecha |
| SERIE_BRECHA | id, codigo_dpto, mes, brecha_promedio |
| CARGA_ETL | id_carga, id_usuario, tipo_dataset, archivo, fecha, exitosos, rechazados, porcentaje_divipola, estado |
| LOG_VALIDACION | id_log, id_carga, regla, registros, aprobada |
| FUENTE_DATOS | id_fuente, nombre, entidad_origen, ultima_actualizacion, registros, validez |
| DIMENSION_CALIDAD | id_dimension, id_fuente, nombre_dimension, puntaje, tendencia |

### 6.2 Cambios necesarios para cumplir los criterios (propuesta)

| Cambio | Motivo |
|---|---|
| USUARIO: hash de contraseña, estado, último acceso; tabla SESION/REFRESH_TOKEN | HU-04 |
| LOG_AUDITORIA (acceso, anonimización, descarte) sin valores sensibles | HU-04, HU-05 |
| CARGA_ETL: id_fuente, hash del archivo, versión de contrato, intento, carga origen | HU-07, HU-12 |
| EXCEPCION_ETL: carga, regla, columna, número de fila, código | HU-03 CA2, HU-07 CA2 |
| DIMENSION_CALIDAD: id_carga y fecha; METRICA_CAMPO | HU-03 |
| ALIAS_MUNICIPIO (variantes de nombre) | HU-01 CA2 |
| INDICADOR_TERRITORIAL: necesidad, cobertura, unidad, inversión ejecutada, id_carga, versión de regla; clave única (municipio, año, hecho, programa, versión) | HU-06, KPI de inversión, trazabilidad |
| CATALOGO de hechos y programas | HU-02, HU-06 |
| ALERTA y REGLA_ALERTA | HU-09 |
| VISTA_GUARDADA | HU-11 |
| TAREA_SINCRONIZACION y VERSION_DATASET | HU-12 |
| Tipos: `registros` a entero, `mes` a fecha, montos en decimal con unidad | Evitar texto formateado |

Regla de privacidad: ninguna tabla admite nombres de personas víctimas, documentos, NUI, direcciones ni biometría. Los datos de cuenta de funcionarios en USUARIO son la única información personal y también se rigen por la Ley 1581.

---

## 7. Contratos de API (propuesta, prefijo `/api/v1`)

| Método y ruta | Función | Roles | HU |
|---|---|---|---|
| POST `/auth/login`, `/auth/refresh`, `/auth/logout` | Sesión | Público / autenticado | 04 |
| GET `/auth/me` | Actor actual | Todos | 04 |
| GET/POST/PATCH `/users` | Usuarios | Admin | 04 |
| POST `/etl/loads` | Subir archivo | Admin | 01, 05 |
| GET `/etl/loads`, `/etl/loads/{id}` | Historial y resumen | Admin, Analista | 01 |
| GET `/etl/loads/{id}/exceptions` | Log | Admin, Analista | 07 |
| POST `/etl/loads/{id}/retry`, `/discard` | Control | Admin | 07 |
| GET `/quality/overview`, `/quality/sources/{id}` | Calidad | Todos | 03 |
| GET `/territories`, `/territories/geometries` | DIVIPOLA y geometrías | Todos | 02 |
| GET `/indicators?departamento&municipio&anio&hecho&programa` | Indicadores y brecha | Todos | 02, 06 |
| GET `/municipalities/{code}/profile` | Ficha municipal | Todos | 02, 06 |
| GET `/municipalities/compare` | Comparación | Todos | 13 |
| GET/PATCH `/alerts` | Alertas | Analista, Directivo | 09 |
| GET `/reports/territory/{code}.pdf`, `/reports/dataset.xlsx` | Exportación | Todos | 10 |
| CRUD `/views` | Vistas guardadas | Todos | 11 |
| CRUD `/sync/jobs` | Programación | Admin | 12 |

Errores con código estable y sin datos sensibles. OpenAPI en `contracts/` se acuerda antes de programar cada módulo; de ahí se generan los tipos del frontend.

---

## 8. Reglas de negocio (a validar)

### 8.1 Brecha (HU-06, D03) — propuesta
`brecha % = max(0, necesidad − cobertura) / necesidad × 100`, con necesidad y cobertura en la **misma unidad** (personas y cupos) para municipio, año, hecho y programa. La inversión se muestra aparte y no se mezcla con cupos. Necesidad 0 o ausente = "sin dato", nunca 0 %. Agregados superiores: razón de sumas, no promedio de porcentajes.

### 8.2 Nivel de brecha (D04)
Alta > 35 · Media 20 a 35, inclusive · Baja < 20 · Sin dato con color y patrón propios. El nivel se distingue por algo más que el color (WCAG 1.4.1).

### 8.3 Calidad (HU-03, D05) — propuesta
- Completitud = campos obligatorios no nulos / esperados.
- Consistencia = registros con DIVIPOLA válido / total.
- Validez = valores con formato correcto / evaluados.
- Índice = 0,40 × completitud + 0,35 × consistencia + 0,25 × validez.
- Umbral: > 70 %. Global ponderado por registros. Incluir duplicados y rezago como metadatos.

### 8.4 Alertas (HU-09, D07) — propuesta
Comparar con el histórico del mismo municipio. Atención: desviación ≥ 2 σ. Revisión Prioritaria: ≥ 3 σ. Exigir mínimo de periodos; si no hay historia suficiente, no disparar. Cada alerta guarda motivo, valores y versión de la regla.

### 8.5 Ingesta
- CSV (UTF-8) y XLSX, máximo 50 MB (límite anunciado en el prototipo).
- Estados: Exitoso (sin rechazos) · Ajustado (con rechazos o homologaciones) · Falla (estructura inválida; no se publica nada).
- Publicación atómica; recargar el mismo archivo no duplica.
- DIVIPOLA: código exacto → nombre normalizado + departamento → alias. Sin coincidencia única, se rechaza; no se adivina.

---

## 9. Hoja de ruta por fases

### 9.1 Orden de ejecución

**Decisión (2026-12-07): la base de datos y el login real se implementan al final.** Hasta entonces se trabaja con datos sintéticos y la sesión de demostración. Esto reemplaza el orden por sprints de la versión anterior.

Las «fases» 1 a 10 de más abajo son **bloques temáticos de tareas**, no el orden de trabajo. El orden es el de estas etapas:

| Etapa | Contenido | Tareas | Depende de |
|---|---|---|---|
| **G0** | Arquitectura limpia completa | Fases 0 a 7 del plan de arquitectura | — |
| **A** | Producto sobre datos de ejemplo: mapa y ficha | F1-03, F1-04, F1-05, F5-01, F5-03 a F5-06, F5-08 a F5-10 | G0, D02 a D04 |
| **B** | Producto sobre datos de ejemplo: carga y privacidad (se procesa sin guardar) | F3-01, F3-02, F3-04, F3-05, F3-07 a F3-09, F3-11 | G0, D08, D09 |
| **C** | Calidad y accesibilidad | F4-02, F4-03, F4-05, F6-01 a F6-07 | A y B |
| **D** | Incrementos que admiten datos de ejemplo: exportación (HU-10, HU-11), alertas (HU-09), comparación temporal (HU-13) | Fases 7, 8 y 10, sin lo que requiera guardar | A, D06, D07 |
| **E** | Servidor y base de datos | F1-06, F1-08, F3-03, F3-06, F3-10, F4-01, F4-04, F5-02, F5-07, fase 9 y el guardado de la fase 8 | D01, D12 |
| **F** | Login real y permisos | Fase 2 completa y «vistas en el perfil» (fase 7) | E, D10 |
| **G** | Endurecimiento y entrega | F6-08 a F6-10, D11 | E y F |

Ya cubierto durante G0: F3-12 (inyección de fórmulas) y F4-06 (reporte de auditoría descargable). F1-01, F1-02 y F1-07 pueden avanzar en cualquier momento.

Consecuencias de este orden:

- **El MVP no se puede entregar antes de las etapas E y F**, porque incluye HU-04 (acceso) y exige datos reales.
- Los incrementos de la etapa D se adelantan al MVP, pero solo como demostración sobre datos sintéticos.
- Hasta la etapa F no se conecta ninguna fuente real: la sesión de demostración no protege información.
- Las reglas que en las etapas A a D se escriban en TypeScript tendrán que trasladarse o duplicarse si D01 confirma un backend en otro lenguaje. Conviene decidir D01 antes de la etapa B.

HU-08 (accesibilidad) se exige desde la etapa A; la etapa C es su auditoría. El equipo aún no tiene velocidad medida: estimar cada etapa antes de iniciarla.

### G0 · Compuerta de entrada
- [ ] Fases 0 a 7 del plan de arquitectura cerradas.
- [ ] `pnpm check` en verde y lint de límites en `error`.
- [ ] Lista de la sección 17 de la skill cumplida o con excepciones documentadas.

### Fase 1 · Definición y fundaciones
| ID | Tarea |
|---|---|
| F1-01 | Validar con referentes: roles y permisos (plan del Hito 1, paso 1) |
| F1-02 | Resolver D01–D12 y registrarlas en `docs/adr/` |
| F1-03 | Plantillas de datasets "Población víctima" y "Oferta institucional", con muestras sintéticas válidas e inválidas; probar DIVIPOLA |
| F1-04 | Acordar método de brecha, periodos y unidades |
| F1-05 | Cargar catálogo oficial DIVIPOLA y geometrías |
| F1-06 | Esqueleto `backend/`, docker-compose, migraciones iniciales, datos semilla |
| F1-07 | CI en ambos proyectos; entorno de pruebas |
| F1-08 | OpenAPI inicial y manejo común de errores y logs sin PII |

**Salida:** un comando levanta todo; `/health` responde; decisiones firmadas.

### Fase 2 · Identidad y acceso (HU-04)
| ID | Tarea |
|---|---|
| F2-01 | Usuarios con contraseña con hash (Argon2id) |
| F2-02 | JWT de vida corta y refresco revocable; cookie `HttpOnly`, `Secure`, `SameSite` |
| F2-03 | Autorización por rol en cada endpoint, caso de uso y action; `proxy.ts` solo optimista |
| F2-04 | Expiración por inactividad en servidor |
| F2-05 | Limitar intentos; auditar accesos |
| F2-06 | Login real: sin selector de perfil, con validación accesible y retorno a la ruta pedida |
| F2-07 | Menú y vistas según rol; página de acceso denegado |

**Salida:** matriz 2.3 cubierta con pruebas positivas y negativas.

### Fase 3 · Ingesta, privacidad y fallas (HU-01, HU-05, HU-07)
| ID | Tarea |
|---|---|
| F3-01 | Subida segura: tipo real, tamaño, límite de descompresión XLSX; mensajes con causa |
| F3-02 | Detector de PII en encabezados y contenido, antes de persistir |
| F3-03 | Borrado garantizado del archivo temporal; auditoría de anonimización |
| F3-04 | Validación estructural por contrato versionado |
| F3-05 | Limpieza de fechas y texto; homologación DIVIPOLA con alias |
| F3-06 | Estados, resumen, publicación atómica |
| F3-07 | Excepciones centralizadas y descarga del detalle sin PII |
| F3-08 | Notificación inmediata en la interfaz al administrador |
| F3-09 | Reintentar, subir corregido, descartar, cancelar |
| F3-10 | Procesamiento asíncrono con progreso real; contadores e insignias reales |
| F3-11 | Diferenciar "descargar comprobante" de "descargar datos" (H-07, RITE T3) |
| F3-12 | Neutralizar inyección de fórmulas en exportaciones |

**Salida:** archivos válidos, corruptos y con PII se comportan según 3.1; cero PII en base, logs y disco.

### Fase 4 · Calidad de datos (HU-03)
| ID | Tarea |
|---|---|
| F4-01 | Calcular dimensiones e índice al cerrar cada carga (8.3) |
| F4-02 | Detalle por campo: nulos y errores |
| F4-03 | Fecha de procesamiento, procedencia y sello de rezago |
| F4-04 | Tendencia frente a la carga anterior; umbral y estado calculados |
| F4-05 | Filtro de fuentes funcional; metodología publicada |
| F4-06 | Reporte de auditoría descargable |

**Salida:** ninguna cifra de calidad está escrita a mano.

### Fase 5 · Brechas y mapa (HU-06, HU-02)
| ID | Tarea |
|---|---|
| F5-01 | Motor de brecha y niveles con casos de referencia |
| F5-02 | Vistas materializadas por territorio, año, hecho y programa; índices |
| F5-03 | Decidir librería de mapa (D02); geometrías simplificadas y cacheadas |
| F5-04 | Coropletas por departamento y municipio; indicador conmutable entre brecha y **población víctima** (HU-02) |
| F5-05 | Filtros efectivos, en cascada, en la URL y como chips removibles |
| F5-06 | Ficha municipal en ≤ 3 clics ("Ver ficha agregada"), con tendencia |
| F5-07 | KPIs, comparativo y serie calculados desde la base |
| F5-08 | Capa de calor (propuesta) |
| F5-09 | Hacer visible el panel de filtros (H-06) |
| F5-10 | Móvil: ficha como hoja inferior, restablecer vista, leyenda accesible, indicador de carga |

**Salida:** filtros recalculan; leyenda coincide; carga < 2 s y API < 500 ms.

### Fase 6 · Accesibilidad, endurecimiento y entrega del MVP (HU-08)
| ID | Tarea |
|---|---|
| F6-01 | Diálogos y paneles con foco atrapado y Esc |
| F6-02 | Mapa con tabulación única y flechas; tabla alternativa equivalente |
| F6-03 | Corregir alto contraste (el usuario 2 aún reportó pérdida de claridad) |
| F6-04 | axe-core, NVDA, 200 % de zoom, 390 px y tableta (681–900 px) |
| F6-05 | Componentes comunes Button, Field, Panel, DataTable, Dialog; una sola librería de íconos |
| F6-06 | Resolver controles sin acción: ayuda, metodología, glosario, recorrido inicial |
| F6-07 | Lenguaje claro y unidades completas ("mil millones") |
| F6-08 | Escaneo OWASP, dependencias y TLS; cifrado en reposo |
| F6-09 | Pruebas de carga; respaldo diario **con restauración ensayada**; monitoreo |
| F6-10 | Prueba de usabilidad del mapa y la ficha; manual y capacitación |

**Salida MVP:** 24 criterios de 3.1 aprobados y RNF de la sección 10 verificados.

### Fase 7 · Exportación y vistas (HU-10, HU-11)
PDF con mapa, indicadores, logo oficial, fecha de corte y fuente; Excel con metadatos; < 3 s. Enlaces con parámetros, vistas en el perfil y exportación de configuraciones; un enlace nunca amplía permisos.

### Fase 8 · Alertas (HU-09)
Motor (8.4), dos niveles, motivo, estados nueva → revisada / en gestión, bitácora y notificaciones reales.

### Fase 9 · Sincronización (HU-12)
Tareas nocturnas, correo de estado, versionado y reversión. Pasa por **el mismo pipeline de privacidad y validación** que la carga manual. Solo fuentes autorizadas.

### Fase 10 · Comparación temporal (HU-13)
Dos municipios, rango de años, líneas multivariable, variación interanual y CSV.

### Fuera de Fase 1 · HU-14
Sin incremento. Se reabre con series suficientes, validación metodológica y gobierno de datos.

---

## 10. Requerimientos no funcionales, privacidad y seguridad

| ID | Requerimiento | Métrica | Verificación | Fase |
|---|---|---|---|---|
| RNF-01 | Ley 1581: sin nombres, documentos, direcciones ni biometría de víctimas | Cero PII; 100 % en auditorías | Pruebas negativas, revisión de esquema y logs | 3, 6 |
| RNF-02 | JWT, RBAC, TLS 1.3, AES-256 en reposo | Cero vulnerabilidades críticas OWASP Top 10; rutas restringidas autenticadas | Escaneo y pruebas de autorización | 2, 6 |
| RNF-03 | Rendimiento | API < 500 ms; mapa < 2 s; exportación < 3 s (HU-10) | Pruebas de carga y medición web; fijar percentil 95 y volumen (propuesta) | 5–7 |
| RNF-04 | Disponibilidad y tolerancia a fallos | 99,5 % de 7:00 a 19:00; respaldo diario | Monitoreo y simulacro de restauración | 6 |
| RNF-05 | Usabilidad y accesibilidad | WCAG 2.1 AA; ficha en ≤ 3 clics; responsive | axe-core, revisión manual, usabilidad | todas |

Controles adicionales (propuesta): supresión de conteos muy pequeños para evitar reidentificación en agregados; secretos fuera del repositorio; retención definida para logs; cabeceras de seguridad con CSP; revisión legal antes de usar datos reales.

---

## 11. Calidad

### 11.1 Pruebas

| Nivel | Frontend | Backend |
|---|---|---|
| Dominio y aplicación (la mayoría) | Vitest | pytest |
| Integración | Adaptadores contra API simulada | API contra PostGIS real |
| Contrato | Tipos generados de OpenAPI | Validación de esquema |
| E2E | Playwright: acceso, carga, mapa, exportación | |
| No funcionales | axe-core | Carga, seguridad, privacidad |

### 11.2 Definition of Ready (propuesta)
Criterios verificables; decisiones asociadas resueltas; contrato de API y de datos; datos de prueba sin PII; permisos definidos; cabe en un sprint.

### 11.3 Definition of Done (Hito 1 + skill)
- Criterios de aceptación aprobados.
- Pruebas funcionales y negativas.
- Verificado que no se persisten identificadores personales.
- Trazabilidad al proceso To-Be y al RNF.
- Lista de la sección 17 de la skill y accesibilidad de lo tocado.
- CI en verde, revisión por otra persona, documentación actualizada.

### 11.4 CI
Typecheck, lint con límites, pruebas, build, auditoría de dependencias, migraciones desde cero y verificación de OpenAPI.

---

## 12. Indicadores de éxito (Balanced Scorecard)

| Perspectiva | KPI | KRI | KCI | Meta | Cómo medir (propuesta) |
|---|---|---|---|---|---|
| Financiera | KPI-01 horas por diagnóstico | KRI-01 sobrecosto por reproceso | KCI-01 auditoría mensual del costo cloud | −65 % del tiempo | Línea base 12–16 h antes del piloto; tiempo carga→exportación |
| Entidades | KPI-02 municipios con ficha actualizada | KRI-02 reclamos por discrepancias | KCI-02 satisfacción directiva trimestral (NPS) | 100 % de municipios | Consulta de cobertura; registro de reclamos |
| Procesos | KPI-03 índice global de calidad | KRI-03 archivos rechazados | KCI-03 validación automática sintáctica y DIVIPOLA | Calidad > 70 %; rechazo < 5 % | Tablero desde CARGA_ETL |
| Aprendizaje | KPI-04 analistas capacitados y activos | KRI-04 uso paralelo de Excel | KCI-04 logs de uso | Adopción 100 % | Auditoría de sesiones sin datos innecesarios |

La eficiencia (−65 %), la calidad y el rechazo se reportan solo con mediciones reales, nunca con datos sintéticos.

---

## 13. Riesgos y supuestos

| Riesgo o supuesto | Impacto | Mitigación |
|---|---|---|
| Sin datos reales ni autorizaciones del SNARIV | Alto | Contratos y muestras sintéticas; adaptadores intercambiables |
| Reglas de brecha y alertas sin acordar | Alto | Configurables y versionadas; D03 y D07 como compuertas |
| Fuga de PII | Crítico | Detección temprana, pruebas negativas, revisión legal |
| Esquemas heterogéneos y cambiantes | Medio | Plantillas versionadas y alias |
| Rendimiento con más de 1.100 polígonos | Medio | Simplificación, caché, prueba técnica en D02 |
| Alcance mayor que la capacidad | Alto | Priorizar MVP; estimar cada etapa antes de iniciarla |
| Resistencia al cambio | Medio | Capacitación, demos, exportación a Excel |
| Cifras inconsistentes entre vistas | Medio | Un solo motor de cálculo y fecha de corte visible |

Validación pendiente (Hito 1): (1) roles y permisos; (2) contratos y reglas DIVIPOLA con muestra autorizada; (3) método de brecha, periodos y unidades; (4) usabilidad del mapa y la ficha; (5) recalibrar prioridades y puntos.

---

## 14. Arranque del desarrollo

- [ ] G0 cumplida.
- [x] Node 26.13.0 y pnpm 12.18.0 instalados.
- [ ] Python 3.12+ y Docker instalados (propuesta; no se necesitan hasta la etapa E).
- [ ] Responsable asignado a cada decisión D01–D12.
- [ ] Backlog cargado en la herramienta del equipo con los ID de este plan.
- [ ] Ramas por historia y revisión obligatoria.
- [ ] Primer paso tras G0: etapa A (ver 9.1), con F1-01 y F1-02 en paralelo.

---

## 15. Anexos

### 15.1 Trazabilidad

| HU | Prioridad | Oportunidad | BPMN | RNF / control | Módulo | Fase |
|---|---|---|---|---|---|---|
| 01 | Must | O1 | 1.0, 2.0, 4.0, 6.0 | RNF-03, KCI-03, KRI-03 | etl | 3 |
| 02 | Must | O3 | 9.0, 10.0 | RNF-03, RNF-05, KPI-02 | territory | 5 |
| 03 | Must | O2 | 7.0 | KPI-03, APO12 | quality | 4 |
| 04 | Must | Transversal | todos | RNF-02 | identity | 2 |
| 05 | Must | Transversal | 3.0 | RNF-01, APO12 | etl | 3 |
| 06 | Must | O3 | 9.0, 10.0 | RNF-03 | territory | 5 |
| 07 | Must | O1 | 4.0, 5.0 | RNF-03, KRI-03 | etl | 3 |
| 08 | Must | Transversal | 10.0 | RNF-05 | shared | 1–6 |
| 09 | Should | O4 | 8.0, 11.0 | RNF-04 | alerts | 8 |
| 10 | Should | O4 | 13.0 | KPI-01 | reports | 7 |
| 11 | Should | O3 | 10.0 | RNF-05 | territory | 7 |
| 12 | Should | O1/O2 | 1.0 | RNF-04 | etl | 9 |
| 13 | Could | O3 | 12.0 | KPI-02 | territory | 10 |
| 14 | Won't | O4 | — | — | — | — |

### 15.2 Backlog de usabilidad (Hito 2)

| Hallazgo | Origen | Tarea |
|---|---|---|
| H-01 términos y efecto de filtros poco claros (corregido en parte) | RITE 1 | F5-05, F6-07 |
| H-02 alto contraste | RITE 1 y 2 | F6-03 |
| H-03 enlace GOV.CO (corregido) | RITE 1 | Prueba de regresión E2E |
| H-04 zoom y desplazamiento (corregido) | RITE 1 | Prueba de regresión E2E |
| H-05 descarga de comprobante (corregido) | RITE 1 | Prueba de regresión E2E |
| H-06 panel de filtros poco visible | RITE 2 | F5-09 |
| H-07 saturación de botones de descarga | RITE 2 | F3-11 |
| Sin carga al cambiar de capa; popup móvil; leyenda móvil | Nielsen 1, 6, 8 | F5-10 |
| Insignias y notificaciones estáticas | Nielsen 1 | F3-10, fase 8 |
| Siglas sin explicar y "mil M" | Nielsen 2 | F6-07 |
| Municipio no depende de departamento; filtros activos poco visibles; se pierden al recargar | Nielsen 2, 6, 7 | F5-05 |
| Modal sin Esc ni foco; ETL no cancelable | Nielsen 3 | F6-01, F3-09 |
| Botones sin acción, "Ocultar filtros", sin ayuda ni recorrido | Nielsen 1, 3, 10 | F6-06 |
| Botones e íconos inconsistentes; nombres de exportación distintos | Nielsen 4 | F6-05, F3-11 |
| Archivo inválido en silencio; 50 MB sin validar; login vacío | Nielsen 5 | F3-01, F2-06 |
| Sin reintento ni detalle de rechazados | Nielsen 9 | F3-07, F3-09 |
| Más de mil paradas de tabulación | Nielsen 6, 7 | F6-02 |
| Gestos táctiles solo hasta 680 px | Alcance Hito 2 | F6-04 |
| Sin guardar vistas ni comparar municipios | Nielsen 7 | Fases 7 y 10 |

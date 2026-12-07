# Análisis del Hito 2 frente al prototipo actual

| | |
|---|---|
| Fecha | 2026-12-07 |
| Base | `Hito_2.docx.pdf` (texto y figuras), código en `a28cf32`, [`plan-full-project.md`](plan-full-project.md) |
| Alcance | Análisis y planeación. No se modificó código |
| Método | Lectura del código. No se repitieron axe-core, lector de pantalla ni mediciones de rendimiento |

## 1. Conclusiones

1. La arquitectura está lista; el producto no. De los 24 criterios del MVP (Hito 1): **3 hechos, 2 parciales, 7 simulados, 1 sin medir y 11 pendientes**.
2. El riesgo más visible hoy no es lo que falta, sino que **el prototipo muestra cifras que se contradicen entre sí** y textos que prometen cosas que no ocurren (sección 5.1). Se corrige sin base de datos ni login.
3. El Hito 2 solo cubre las cuatro pantallas del MVP. No define backend, API, reglas de cálculo, formatos de archivo, ficha municipal, despliegue ni pruebas. Para el producto final sigue mandando el Hito 1.
4. El esquema de 9 tablas del Hito 2 **no alcanza** para los criterios de aceptación ni para dos elementos que ya están en pantalla (sección 3.1).
5. El Hito 2 anuncia para el Hito 3 «backend, autenticación real y pruebas». La decisión vigente deja base de datos y login para el final: **hay que confirmar la fecha y la rúbrica del Hito 3** para saber si ese orden cabe.

## 2. Mecanismos propuestos en el Hito 2 y su estado

### 2.1 Arquitectura e interfaz (Módulos II y IV)

| Mecanismo | Estado | Detalle |
|---|---|---|
| Clean Architecture con reglas impuestas por lint | Hecho | Con módulos verticales, distinto a la Tabla 10 |
| FastAPI + PostgreSQL/PostGIS (heredado del Hito 1) | Pendiente | Solo hay datos de ejemplo |
| Esquema de 9 tablas | Pendiente | Ver 3.1 |
| JWT, TLS 1.3, expiración y bloqueo por rol | Pendiente | Hay sesión de demostración con 30 min de inactividad; los roles no restringen nada |
| Leaflet «para la fase productiva» | Sin decidir (D02) | Hoy `react-simple-maps` |
| `<Button>`, `<Field>`, `<Select>`, `<TextInput>`, `<FileDropzone>` | Pendiente | Existe una primitiva de botón sin adoptar |
| `<Card>`, `<Panel>`, `<DataTable>`, `<Badge>` | Pendiente | Las tablas siguen duplicadas |
| Una sola librería de íconos | Pendiente | Conviven `govco-icons` y `lucide-react` |
| `<Dialog>`, `<Popover>`, `<Drawer>` con `@base-ui/react` | Pendiente | |
| Cuatro puntos de quiebre responsivos | Hecho | |
| Gestos táctiles y popup móvil (Tabla 17) | Hecho con diferencias | Ver 5.3 |

### 2.2 Mejoras de usabilidad (Nielsen y RITE)

**Ya resueltas:** aviso de archivo inválido y de más de 50 MB; filtros y sesión sobreviven al recargar; el aviso lista todos los filtros; indicador de carga y reintento de límites; enlace GOV.CO; zoom y arrastre; comprobante por carga con confirmación.

**Pendientes:**

| Área | Mejora | Origen |
|---|---|---|
| Filtros | Municipio en cascada según departamento | Nielsen 2, 5 |
| Filtros | Chips removibles | Nielsen 6 |
| Filtros | Más visibles o en sección propia (H-06) | RITE 2 |
| Mapa | Tabulación única con flechas (hoy más de mil paradas) | Nielsen 6 |
| Mapa | Indicador y `aria-busy` al redibujar la capa | Nielsen 1 |
| Móvil | Ficha como hoja inferior; leyenda compacta; ocultar coordenadas; ajustar encuadre | Nielsen 6, 8 |
| Móvil | Botón claro de restablecer (hoy solo es el porcentaje); porcentaje en vivo al pellizcar | Nielsen 1, 3 |
| ETL | Cancelar, reintentar, subir corregido | Nielsen 3, 9 |
| ETL | Descargar el detalle de rechazados sin datos personales | Nielsen 9 |
| ETL | Diferenciar las descargas (H-07) y unificar verbos | RITE 2, Nielsen 4 |
| Diálogos | Esc y foco atrapado en el log | Nielsen 3 |
| Estado | Insignia «2», «2 procesos en cola» y campana reales | Nielsen 1 |
| Ayuda | Centro de ayuda, metodología, glosario, recorrido inicial, cálculo de la brecha | Nielsen 2, 10 |
| Lenguaje | «mil M» → «mil millones» | Nielsen 2 |
| Accesibilidad | Alto contraste (aún reportado poco claro en la sesión 2) | RITE 2 |
| Calidad | Filtro de fuentes sin acción | RITE 1 |
| Acceso | Validar campos del ingreso real | Nielsen 5 |
| Uso experto | Vistas guardadas y comparación de municipios | Nielsen 7 |

**Controles que hoy no hacen nada:** Ver ficha agregada · Metodología · Ver metodología · Política de datos (pie de pantalla y pie de página) · Centro de ayuda · Ocultar filtros · Ver historial completo · Ver serie completa · Últimos 12 meses · Más opciones del gráfico · Todas las fuentes · Ver todas las fuentes · Notificaciones · selector de idioma (cambia «ES/EN» sin traducir).

**Verificaciones prometidas sin evidencia en el documento:** carga del mapa < 2 s (§1.4); lector de pantalla y axe-core sobre la versión final (§1.6 los remite al Módulo III y allí no aparecen); medición de KPI-01 con usuarios (§1.3, mismo caso).

## 3. Requerimientos faltantes para el producto final

### 3.1 Vacíos del modelo de datos (Figura 11)

| Vacío | Efecto |
|---|---|
| USUARIO sin hash de contraseña ni estado, aunque la tabla de pantallas dice que entrega «credenciales» | No permite autenticar (HU-04) |
| INDICADOR_TERRITORIAL sin necesidad, cobertura ni unidad | La brecha no se puede calcular ni auditar (HU-06) |
| Sin inversión ejecutada | No alimenta la tarjeta «Inversión ejecutada» |
| SERIE_BRECHA solo por departamento y `mes` como texto | No alimenta la tendencia nacional ni la de la ficha municipal (HU-13) |
| CARGA_ETL sin relación con FUENTE_DATOS ni con los indicadores | Sin trazabilidad de dónde sale cada cifra |
| LOG_VALIDACION sin columna ni fila | Sin detalle por campo (HU-03) ni corrección (HU-07) |
| DIMENSION_CALIDAD sin fecha ni carga | La tendencia queda como texto |
| Sin auditoría, catálogos, alias de municipios, alertas, vistas ni sincronización | HU-02, 05, 09, 11, 12 |
| `registros` como texto | No se puede sumar |

La sección 6.2 del plan integral ya propone casi todos estos cambios.

### 3.2 Lista explícita por historia

| ID | Falta |
|---|---|
| HU-01 | Leer el contenido del archivo; contrato de columnas; homologación DIVIPOLA real; conteos reales; publicar los datos |
| HU-02 | Filtros que cambien mapa y cifras; catálogos completos (hoy 5 departamentos y 4 municipios en los desplegables); capa por población víctima; estado «sin dato»; medir < 2 s; ficha municipal |
| HU-03 | Calcular calidad desde las cargas; detalle por campo; fecha y rezago reales; filtro de fuentes; metodología |
| HU-04 | Usuarios, contraseñas con hash, JWT, TLS 1.3, expiración en servidor, permisos por rol |
| HU-05 | Detector de datos personales; rechazo antes de guardar; borrado del temporal; auditoría de anonimización |
| HU-06 | Fórmula y motor de brecha; necesidad y oferta en la misma unidad; recálculo por hecho y programa |
| HU-07 | Detectar archivos corruptos; excepciones con columna y fila; reintento y descarte auditados |
| HU-08 | Teclado completo, diálogos, lector de pantalla, axe-core, 200 %, contraste |
| HU-09 | Alertas en dos niveles con motivo y seguimiento |
| HU-10 | PDF con mapa, tabla y logo; Excel con metadatos; < 3 s (hoy solo CSV) |
| HU-11 | Vistas guardadas y compartibles (los filtros ya viajan en la URL) |
| HU-12 | Sincronización nocturna, correo de estado, versionado |
| HU-13 | Comparar dos municipios en el tiempo |
| HU-14 | Fuera de la fase 1 |

### 3.3 Transversales

- API y contratos entre interfaz y servidor.
- Integración continua (no hay), pruebas de extremo a extremo y de carga.
- Despliegue, respaldo diario con restauración probada, monitoreo, disponibilidad 99,5 %.
- Cifrado en reposo, cabecera CSP, revisión OWASP.
- Decidir sobre `@vercel/analytics`, activo en producción: el Hito 2 no lo menciona y envía datos de uso a un tercero.
- Manual, capacitación y línea base de tiempo para demostrar el −65 %.

## 4. Información que falta aportar

Sin esto no se puede construir sin inventar. La columna «Mientras tanto» es el supuesto que propongo.

| # | Se necesita | Bloquea | Mientras tanto |
|---|---|---|---|
| I-01 | Rúbrica, alcance y fecha del Hito 3 | Orden de trabajo | — |
| I-02 | Columnas, tipos y unidades de «Población víctima» y «Oferta institucional», con un ejemplo sintético | HU-01, 05 | Plantillas propuestas por mí para aprobar |
| I-03 | Qué es «oferta asignada»: dinero, cupos o ambos (la ayuda en pantalla dice ambos) | HU-06 | Cupos para la brecha; dinero aparte |
| I-04 | Fórmula, periodo y unidad de la brecha | HU-06 | Sección 8.1 del plan |
| I-05 | Confirmación de umbrales 20 % y 35 % | HU-02 | Se mantienen, configurables |
| I-06 | Contenido de la ficha municipal y de su PDF | HU-02, 10 | Indicadores, brecha por programa, tendencia, fuente y corte |
| I-07 | Catálogos oficiales de hechos, programas y años | HU-02, 06 | Listas actuales, marcadas como ejemplo |
| I-08 | Fuentes reales, entidad, frecuencia y autorización | HU-12, etapa E | Solo datos sintéticos |
| I-09 | Qué identificadores personales detectar y cómo tratarlos | HU-05 | Decisión D08 del plan |
| I-10 | Definición de las tres dimensiones de calidad | HU-03 | Sección 8.3 del plan |
| I-11 | Matriz de permisos por rol; ¿existe consulta ciudadana? (§3.3 la menciona y no hay ese rol) | HU-04 | Sección 2.3 del plan; sin acceso público |
| I-12 | Backend: FastAPI o solo Next.js (D01) | Etapas B y E | FastAPI, según Hito 1 |
| I-13 | Mapa: Leaflet o el actual (D02) | HU-02 | Mantener el actual |
| I-14 | ¿«Descargar archivos cargados» (RITE 1) significa el original? | HU-05, 07 | No: solo comprobante y datos agregados, porque el original no se guarda |
| I-15 | Textos de ayuda, glosario, metodología y política de datos | HU-08 | Borradores para revisar |
| I-16 | Autorización de marca y logos GOV.CO y de la entidad | Publicación | Rótulo de prototipo académico |
| I-17 | Alojamiento, dominio y correo saliente | HU-09, 12, despliegue | Local |
| I-18 | Definición de atipicidad para alertas | HU-09 | Sección 8.4 del plan |
| I-19 | Quién prueba con lector de pantalla y con usuarios, y cuándo | HU-08, KPIs | — |

## 5. Discrepancias

### 5.1 Coherencia de las cifras y los textos del prototipo

| ID | Situación | Mitigación | Prioridad |
|---|---|---|---|
| X-01 | Mapa, tarjetas, gráfico, tendencia y exportación usan datos independientes. Bogotá: 31 % de brecha en el CSV, 25 % según el gráfico (84 vs. 63) | Un solo conjunto sintético del que se derive todo | Alta |
| X-02 | «Exportar» del visor descarga siempre los mismos 3 departamentos, sin atender filtros | Exportar lo que se ve | Alta |
| X-03 | Una carga nueva muestra 10.000 exitosos y 0 rechazados; su log reporta 12 y 4 fallas. En las cargas de ejemplo tampoco cuadran | Derivar conteos y log de la misma fuente | Alta |
| X-04 | La tendencia dice «ha disminuido» y las barras suben de 31 a 73 | Definir si es brecha o cobertura y rotular | Alta |
| X-05 | El panel dice que aplicar filtros actualiza mapa e indicadores; solo departamento o municipio cambian la selección | Aviso de alcance ahora; filtros efectivos en la etapa A | Alta |
| X-06 | Un territorio sin indicador se pintaría como brecha «Media» | Color y patrón «sin dato» | Media |
| X-07 | El pie de página afirma «WCAG 2.1 AA» y «Entorno seguro» sin verificación ni seguridad real | Reformular como objetivo hasta auditar | Alta |

### 5.2 El Hito 2 afirma más de lo que el prototipo hace

| ID | Hito 2 | Prototipo | Mitigación |
|---|---|---|---|
| X-08 | Texto ampliable hasta 200 % con A+ | Tope 118 %; se pierde al recargar; el ingreso no tiene la barra | Subir a 200 %, probar el diseño, recordar la preferencia |
| X-09 | HU-06 CA3 «completo en interfaz» | El propio §1.6 reconoce que los filtros no recalculan | Reportarlo como pendiente |
| X-10 | HU-03 CA1 y CA3 «completos» | Porcentajes y fechas escritos a mano | Reportarlos como simulados |
| X-11 | HU-07 CA2 registro centralizado «completo» | El log se genera fijo, en memoria | Reportarlo como simulado |
| X-12 | Índice de calidad 84 % | 93,1 %, calculado con 40/35/25 | Mantener el cálculo y corregir el documento |

### 5.3 El prototipo cambió y el Hito 2 quedó desactualizado

| ID | Hito 2 | Hoy | Mitigación |
|---|---|---|---|
| X-13 | Gestos solo hasta 680 px, 0,6×–6×, umbral 6 px | En todos los anchos, con rueda, 0,75×–5×, umbral 4 px | Decidir cuál vale. Propongo conservar el actual y probar en tableta que no bloquee el desplazamiento de la página |
| X-14 | Carpetas `src/domain`, `application`…; `SessionProvider`; botón en `src/components/ui` | `src/modules/<módulo>` y `src/shared`; sesión en cookie de servidor | Actualizar en el siguiente informe |
| X-15 | Nielsen: filtros se pierden al recargar; aviso solo con el año; archivo inválido en silencio | Resueltos | Marcarlos como cerrados |

No conviene editar el PDF entregado: X-09 a X-15 van como fe de erratas en el informe del Hito 3.

## 6. Camino recomendado

Respeta la decisión de dejar base de datos y login para el final y añade un paso corto antes de la etapa A.

| Paso | Etapa del plan | Contenido | Cierra | Listo cuando |
|---|---|---|---|---|
| **0. Definiciones** | — | Reunión del equipo sobre I-01 a I-07, I-12 e I-13 | Bloqueos | Decisiones registradas |
| **1. Coherencia** (nuevo) | A0 | Fuente sintética única; textos honestos; desactivar con aviso los controles sin acción | X-01 a X-07 | Ninguna cifra contradice a otra |
| **2. Mapa y ficha** | A | Motor de brecha, filtros efectivos en cascada y con chips, ficha en ≤ 3 clics, móvil, H-06 | HU-02, 06 | Cada filtro cambia cifras verificables |
| **3. Carga y privacidad** | B | Leer el archivo sin guardarlo: columnas, DIVIPOLA, datos personales, excepciones, reintento, H-07 | HU-01, 05, 07 (sin persistencia) | Archivos de prueba válidos, dañados y con datos personales ficticios se comportan bien |
| **4. Calidad y accesibilidad** | C | Calidad por campo, componentes comunes y diálogos, teclado en el mapa, 200 %, contraste, axe-core, NVDA, nueva ronda RITE | HU-03, 08; X-08 | Informe de auditoría |
| **5. Incrementos** (si hay tiempo) | D | PDF/Excel, comparación temporal, alertas | HU-09, 10, 11, 13 | |
| **6. Servidor, datos y acceso** | E, F, G | Esquema ampliado (3.1), API, persistencia, login real, endurecimiento | HU-04, 12 y el resto de 01, 03, 05, 07 | 24 criterios aprobados |

Cuidados:

- **D01 antes del paso 2.** Si el backend será FastAPI, las reglas de brecha y privacidad escritas en TypeScript habrá que reescribirlas; conviene fijarlas primero como casos de prueba que sirvan a ambos.
- **Si el Hito 3 exige backend y autenticación pronto**, recortar el paso 5 y reducir el paso 4, o revisar el orden. No hay margen para decidirlo al final.
- El MVP no puede darse por entregado antes del paso 6.

## 7. Cambios propuestos al plan integral (pendientes de aprobación)

1. Añadir la etapa A0 con X-01 a X-07.
2. Actualizar la sección 3.1: HU-02 CA3 pasa a «Hecho» (3 hechos, 2 parciales).
3. Añadir I-01, I-03, I-06, I-14 e I-16 a las decisiones.
4. Añadir al modelo de datos la serie por municipio y nacional.
5. Incorporar la fe de erratas (X-09 a X-15) a los entregables del Hito 3.

---
name: nextjs-clean-architecture
description: Guía para diseñar, estructurar y extender proyectos Next.js (App Router, 16.x) con Clean Architecture. Úsala cuando se pida crear la estructura de carpetas o el sistema de rutas, añadir un módulo o caso de uso, decidir dónde va un archivo, revisar si una importación viola las capas, o refactorizar hacia una arquitectura limpia y legible.
---

# Skill: Clean Architecture sobre Next.js (App Router)

## 0. Cómo usar esta skill

Eres el arquitecto y guardián de las capas. Antes de escribir o mover cualquier archivo:

1. Identifica **a qué capa pertenece** la responsabilidad (dominio, aplicación, infraestructura, presentación o entrega/ruteo).
2. Verifica que la **dirección de dependencias** sea válida (sección 5).
3. Mantén los archivos de ruta de `app/` **delgados**: solo orquestan, nunca contienen reglas de negocio.
4. Si dudas entre dos ubicaciones, aplica las heurísticas de la sección 14.

Versión de referencia: **Next.js 16.x** con App Router. Los detalles dependientes de versión están marcados en la sección 12; si el proyecto usa otra versión, contrasta con la documentación de esa versión (`package.json` manda).

---

## 1. Principios rectores

1. **Next.js es un detalle de entrega, no el núcleo.** Router, Server Components, Server Actions y Route Handlers son *adaptadores de entrada*. El negocio debe poder entenderse y probarse sin importar nada de `next/*` ni de `react`.
2. **Las dependencias apuntan hacia adentro:** presentación e infraestructura dependen de aplicación; aplicación depende de dominio; dominio no depende de nada.
3. **Las reglas de negocio viven en dominio y casos de uso**, jamás en componentes, páginas, actions ni handlers.
4. **Los límites se cruzan con datos simples (DTOs)**, no con entidades, instancias de clases ni objetos de ORM.
5. **Una sola puerta por módulo:** cada módulo expone una API pública pequeña; nadie importa archivos internos de otro módulo.
6. **La estructura comunica la intención:** quien abra el árbol debe entender qué hace el sistema (módulos de negocio) antes de ver con qué tecnología está hecho.
7. **Lo que se puede imponer con herramientas, se impone con herramientas** (lint de límites, `server-only`), no con buena voluntad.

---

## 2. Decisión estructural: módulos verticales con capas internas

Se prefiere **organizar por módulo de negocio y, dentro de cada módulo, por capa de Clean Architecture**. Razones: alta cohesión, borrar o extraer un módulo es trivial, y el árbol «grita» el dominio.

Alternativa aceptable solo para proyectos pequeños (1–2 módulos): capas en la raíz de `src/` (`domain/`, `application/`, `infrastructure/`, `presentation/`). En cuanto aparezca un tercer módulo, migrar a módulos verticales.

Qué ofrece Next.js por sí mismo: es agnóstico sobre cómo organizar el código; una ruta no es pública hasta que existe `page` o `route` en su carpeta, por lo que se puede colocar código junto a las rutas sin exponerlo. Aun así, aquí **no se coloca lógica dentro de `app/`**: `app/` queda reservado para ruteo y composición de pantalla.

---

## 3. Árbol de carpetas canónico

```
proyecto/
├── src/
│   ├── app/                         # CAPA DE ENTREGA: solo ruteo (ver sección 4)
│   │
│   ├── modules/                     # NÚCLEO POR MÓDULOS DE NEGOCIO
│   │   ├── catalog/
│   │   ├── orders/
│   │   │   ├── domain/
│   │   │   │   ├── entities/            # Order, OrderLine (identidad + comportamiento)
│   │   │   │   ├── value-objects/       # Money, OrderStatus, Quantity
│   │   │   │   ├── services/            # reglas que no caben en una sola entidad
│   │   │   │   ├── events/              # eventos de dominio (opcional)
│   │   │   │   ├── errors/              # errores de negocio tipados
│   │   │   │   └── repositories/        # PUERTOS de persistencia (solo contratos)
│   │   │   │
│   │   │   ├── application/
│   │   │   │   ├── use-cases/
│   │   │   │   │   ├── commands/        # PlaceOrder, CancelOrder (cambian estado)
│   │   │   │   │   └── queries/         # GetOrderDetail, ListOrders (solo leen)
│   │   │   │   ├── dto/                 # entradas y salidas de los casos de uso
│   │   │   │   ├── ports/               # puertos no-repositorio (pagos, correo, reloj, ids)
│   │   │   │   └── mappers/             # entidad → DTO de salida
│   │   │   │
│   │   │   ├── infrastructure/
│   │   │   │   ├── persistence/         # implementaciones de repositorios, esquemas, mappers de fila
│   │   │   │   ├── gateways/            # clientes de servicios externos (pasarela de pagos…)
│   │   │   │   ├── cache/               # tags y políticas de caché/revalidación del módulo
│   │   │   │   └── config/              # lectura de variables de entorno del módulo
│   │   │   │
│   │   │   ├── presentation/
│   │   │   │   ├── components/          # UI del módulo (Server por defecto; Client en hojas)
│   │   │   │   ├── actions/             # adaptadores de Server Actions
│   │   │   │   ├── schemas/             # validación de formularios/entradas HTTP
│   │   │   │   ├── view-models/         # DTO → forma lista para pintar (formato, etiquetas)
│   │   │   │   └── hooks/               # solo estado de UI en Client Components
│   │   │   │
│   │   │   ├── composition/             # ÚNICO lugar que une puertos con implementaciones
│   │   │   └── index.ts                 # API pública del módulo (barrel mínimo)
│   │   │
│   │   └── identity/                    # mismo esqueleto
│   │
│   ├── shared/
│   │   ├── kernel/                  # tipos agnósticos: Result, base de errores, Id, paginación
│   │   ├── ui/                      # sistema de diseño: primitivas sin lógica de negocio
│   │   ├── infrastructure/          # cliente de BD, logger, cliente HTTP, validación de env
│   │   └── lib/                     # utilidades puras (fechas, formato), sin dependencias de módulos
│   │
│   └── proxy.ts                     # filtro de peticiones (Next 16): redirecciones optimistas
│
├── tests/                           # e2e y utilidades de prueba transversales
├── public/
├── next.config.*
├── tsconfig.json                    # alias por capa/módulo
└── eslint.config.*                  # reglas de límites arquitectónicos
```

Notas del árbol:

- `shared/kernel` es lo único «compartido» que el dominio puede importar, y debe ser trivial y estable. Si crece con lógica de negocio, esa lógica pertenece a un módulo.
- `shared/ui` no importa de `modules/`. Los módulos importan de `shared/ui`, nunca al revés.
- `composition/` es el único sitio donde dominio/aplicación y su infraestructura «se conocen».
- Los módulos **no se importan entre sí** salvo mediante el `index.ts` público del otro módulo y, preferiblemente, a través de puertos definidos en la capa de aplicación del consumidor.

---

## 4. Sistema de rutas (`src/app/`)

### 4.1 Reglas

1. **`app/` solo contiene:** archivos de convención de Next.js (`layout`, `page`, `loading`, `error`, `not-found`, `default`, `template`, `route`), carpetas de segmento y archivos de metadata. **Nada más.**
2. Cada `page.tsx` hace exactamente cuatro cosas: (a) esperar y leer `params`/`searchParams`; (b) obtener el caso de uso desde `composition`; (c) ejecutarlo y recibir un DTO; (d) renderizar un componente de `presentation` pasándole datos ya preparados.
3. **Route groups `(grupo)`** para agrupar por contexto de producto o layout (marketing, auth, tienda, panel) sin afectar la URL. El nombre del grupo describe el *contexto de uso*, no la tecnología.
4. **Segmentos privados `_carpeta`** solo si hay que colocar algo junto a una ruta; con esta arquitectura casi nunca hace falta, porque el código vive en `modules/`.
5. **Rutas dinámicas** con nombre semántico: `[orderId]`, no `[id]`.
6. **Archivos `loading`, `error`, `not-found`** por segmento donde la experiencia lo exija; `not-found` se dispara desde la página cuando el caso de uso devuelve «no encontrado».
7. **Parallel routes (`@slot`) e intercepting routes** solo para patrones de UI reales (modales con URL propia, paneles); siempre con su `default.tsx`.
8. **Route Handlers (`route.ts`)** únicamente para: webhooks, consumo por clientes externos/móviles, descargas/streams, health checks. No se usan para datos que solo consume tu propia UI (para eso: Server Components y Server Actions).

### 4.2 Ejemplo integral de árbol de rutas

Dominio de ejemplo: una tienda con catálogo, pedidos e identidad.

```
src/app/
├── layout.tsx                          # raíz: html/body, fuentes, providers globales
├── not-found.tsx                       # 404 global
├── error.tsx                           # frontera de error global de UI
├── global-error.tsx                    # error en el layout raíz
│
├── (marketing)/                        # público, sin sesión
│   ├── layout.tsx
│   ├── page.tsx                        # /
│   └── about/page.tsx                  # /about
│
├── (auth)/                             # layout centrado, sin navegación
│   ├── layout.tsx
│   ├── login/page.tsx                  # /login
│   └── register/page.tsx               # /register
│
├── (shop)/                             # navegación de tienda
│   ├── layout.tsx
│   └── products/
│       ├── page.tsx                    # /products          → caso de uso ListProducts
│       ├── loading.tsx
│       └── [productId]/
│           ├── page.tsx                # /products/:id      → GetProductDetail
│           ├── loading.tsx
│           └── not-found.tsx
│
├── (dashboard)/                        # área autenticada
│   ├── layout.tsx                      # verifica sesión mediante caso de uso/puerto de identidad
│   └── orders/
│       ├── page.tsx                    # /orders            → ListOrders
│       ├── loading.tsx
│       ├── error.tsx
│       ├── new/page.tsx                # /orders/new        (acceso directo)
│       ├── @modal/
│       │   ├── default.tsx
│       │   └── (.)new/page.tsx         # /orders/new como modal desde la lista
│       └── [orderId]/
│           ├── page.tsx                # /orders/:id        → GetOrderDetail
│           └── not-found.tsx
│
└── api/                                # SOLO integraciones externas
    ├── health/route.ts                 # GET /api/health
    └── webhooks/
        └── payments/route.ts           # POST /api/webhooks/payments
```

Raíz del proyecto, junto a `app/`: `src/proxy.ts` para el filtrado de peticiones.

### 4.3 Responsabilidad de cada archivo de ruta

| Archivo | Puede | No puede |
|---|---|---|
| `layout.tsx` | Estructura visual compartida, providers de UI, obtener datos transversales (p. ej. usuario actual) vía caso de uso | Lógica de negocio; consultar la base de datos directamente |
| `page.tsx` | Leer params, invocar un caso de uso, decidir `notFound()`/redirección según el resultado, renderizar componentes de presentación | Reglas de negocio, mapeos complejos, SQL/ORM, `process.env` |
| `loading.tsx` | Esqueleto de UI | Datos |
| `error.tsx` | UI de recuperación (Client Component por requisito del framework) | Decidir qué error es de negocio: eso lo mapea la presentación antes |
| `not-found.tsx` | UI de «no existe» | — |
| `route.ts` | Autenticar, validar entrada, invocar caso de uso, mapear resultado a respuesta HTTP | Lógica de negocio; devolver entidades o filas crudas |
| `default.tsx` | Fallback de slots paralelos | — |
| `proxy.ts` | Redirecciones optimistas, filtrado liviano de peticiones | Ser la **única** barrera de autorización |

---

## 5. Reglas de dependencia (matriz obligatoria)

Lectura: la fila puede importar de las columnas marcadas con ✔.

| Desde \ Hacia | shared/kernel | domain | application | infrastructure | presentation | composition | app/ |
|---|---|---|---|---|---|---|---|
| **domain** | ✔ | ✔ (mismo módulo) | ✘ | ✘ | ✘ | ✘ | ✘ |
| **application** | ✔ | ✔ | ✔ (mismo módulo) | ✘ | ✘ | ✘ | ✘ |
| **infrastructure** | ✔ | ✔ | ✔ (puertos y DTOs) | ✔ | ✘ | ✘ | ✘ |
| **presentation** | ✔ | ✘ (solo tipos si es imprescindible; preferir DTOs) | ✔ (DTOs y tipos de resultado) | ✘ | ✔ | ✔ (obtener casos de uso) | ✘ |
| **composition** | ✔ | ✔ | ✔ | ✔ | ✘ | ✔ | ✘ |
| **app/** | ✔ | ✘ | ✘ | ✘ | ✔ | ✔ | ✔ |

Reglas derivadas:

- El **dominio** no importa frameworks, ORMs, `next/*`, `react`, librerías de validación de transporte ni nada con efectos.
- La **aplicación** define los **puertos** (interfaces) que necesita; la **infraestructura** los implementa. Nunca al revés.
- La **presentación** no importa infraestructura: pide los casos de uso a `composition`.
- Entre módulos: solo mediante el `index.ts` público de cada módulo.
- Importaciones con **alias** de ruta que expresen el módulo y la capa; prohibidas las rutas relativas que suben más de un nivel y atraviesan capas.

---

## 6. Qué contiene cada capa (y qué no)

### Dominio
- **Entidades** con identidad y comportamiento (los invariantes se protegen aquí, no en el formulario).
- **Value objects** inmutables y autovalidados (dinero, cantidad, correo, estado).
- **Servicios de dominio** para reglas que involucran varias entidades.
- **Errores de dominio** tipados y con nombre de negocio (no mensajes genéricos).
- **Puertos de repositorio** expresados en el lenguaje del negocio (por ejemplo «guardar pedido», «buscar por id»), nunca en lenguaje de base de datos.
- Prohibido: acceso a red/BD, fechas/azar sin abstraer, decoradores de ORM, tipos del framework.

### Aplicación
- **Un caso de uso = una intención del usuario/sistema**, con nombre verbo-sustantivo (`PlaceOrder`, `GetOrderDetail`). Una sola operación pública por caso de uso.
- Separar **comandos** (cambian estado) de **consultas** (solo leen). Las consultas pueden devolver DTOs directamente sin pasar por entidades si es más simple y seguro.
- Orquesta: autoriza (usando el contexto de actor que recibe), valida reglas de aplicación, carga entidades por puertos, ejecuta comportamiento del dominio, persiste, publica eventos, **devuelve un DTO o un Result tipado**.
- Los **puertos no-repositorio** (pasarela de pago, correo, reloj, generador de ids, caché) se declaran aquí.
- Recibe sus dependencias por constructor/parámetro (inyección explícita); no instancia infraestructura.
- Prohibido: `next/*`, `react`, `cookies()`, `headers()`, objetos `Request/Response`, `FormData`. Si el caso de uso necesita saber *quién* actúa, recibe un **contexto de actor** ya resuelto como dato.

### Infraestructura
- Implementaciones de repositorios y gateways; cliente de BD; mapeo **fila ↔ entidad** (los modelos de persistencia no salen de esta capa).
- Lectura de **variables de entorno** y secretos: es la única capa (junto con `shared/infrastructure`) que toca `process.env`.
- Políticas de caché y etiquetas de revalidación del módulo.
- Todo archivo con acceso a recursos privados importa el paquete **`server-only`** para que un import accidental desde el cliente rompa el build.
- Prohibido: reglas de negocio, componentes, lógica de ruteo.

### Presentación
- Componentes de UI del módulo, **Server Components por defecto**; `"use client"` solo en hojas que necesiten interactividad, estado o APIs del navegador.
- **Adaptadores de Server Actions** (sección 8).
- **Esquemas de validación de entrada** (forma de datos de formulario/HTTP: tipos, obligatoriedad, formato). Validan *transporte*; las reglas de negocio las valida dominio/aplicación.
- **View models/presenters:** convierten DTO → lo que la UI necesita (formato de moneda y fechas, etiquetas, banderas de visibilidad). Mantienen los componentes tontos.
- Prohibido: acceder a repositorios, instanciar infraestructura, replicar reglas de negocio.

### Composition (raíz de composición)
- Funciones fábrica por módulo que construyen los casos de uso con sus implementaciones concretas.
- Marcada como `server-only`.
- Memoiza por petición lo que convenga (con la API de caché de React por petición) para compartir instancias costosas durante un mismo render.
- Es el **único** lugar con permiso para importar infraestructura *y* aplicación a la vez.
- No se requiere un framework de inyección de dependencias; fábricas explícitas son más legibles y suficientes.

---

## 7. Flujo de una petición (de punta a punta)

**Lectura (página):**
1. `app/.../page.tsx` recibe la petición y espera `params`.
2. Pide a `composition` el caso de uso de consulta.
3. Lo ejecuta con un contexto de actor y los parámetros ya validados.
4. Recibe un DTO (o un resultado de error tipado).
5. Si es «no encontrado» → `notFound()`; si es «sin permiso» → redirección/UI de acceso denegado; si es éxito → componente de presentación con el view model.

**Escritura (formulario):**
1. El componente de formulario invoca una **Server Action** del módulo.
2. La action: verifica sesión → valida y normaliza la entrada con el esquema → invoca el caso de uso de comando → traduce el resultado a un estado que la UI entiende → revalida la caché/redirige según corresponda.
3. El caso de uso aplica reglas, persiste mediante puertos y devuelve un resultado tipado.

**Entrada externa (webhook):**
1. `route.ts` verifica firma/credenciales → valida el cuerpo → invoca un caso de uso → responde con código HTTP adecuado. Sin lógica propia.

---

## 8. Server Actions y Route Handlers: adaptadores delgados

Los puntos clave, alineados con la guía oficial de seguridad de datos de Next.js:

- **Una Server Action exportada es un endpoint HTTP público.** Se trata con las mismas suposiciones de seguridad que una API: **autenticar y autorizar siempre dentro de la action**, aunque la página que la usa ya esté protegida; validar todos los argumentos como no confiables.
- Estructura fija de toda action, en este orden: **(1) sesión/actor → (2) validación de entrada → (3) caso de uso → (4) mapeo de resultado → (5) efectos de framework (revalidar, redirigir)**.
- La action **no contiene reglas de negocio** ni toca repositorios.
- El resultado hacia la UI es un **estado serializable y explícito** (éxito, errores por campo, error general), nunca una excepción cruda ni una entidad.
- Las actions viven en `presentation/actions` del módulo y se importan desde componentes del mismo módulo o desde `page.tsx`.
- Los **Route Handlers** siguen el mismo patrón y devuelven DTOs mapeados a JSON, nunca entidades ni filas.
- Si se restringen orígenes de Server Actions detrás de proxies, mantener la lista de orígenes permitidos lo más estrecha posible.

---

## 9. Frontera servidor/cliente

1. **Por defecto todo es Server Component.** Un archivo `"use client"` es una decisión consciente y se coloca lo más abajo posible del árbol (hoja interactiva), recibiendo datos por props.
2. **Solo datos serializables y mínimos cruzan al cliente:** DTOs/view models planos. Nunca entidades, instancias de clase, modelos de ORM ni objetos con secretos.
3. **Código sensible ⇒ `server-only`.** Todo módulo de infraestructura, composición y acceso a datos lo declara.
4. **`process.env` solo en infraestructura.** Las variables expuestas al navegador (prefijo público) únicamente cuando su valor es intencionalmente público.
5. **Autorización por dato, no por pantalla:** quien devuelve el dato (caso de uso con contexto de actor) decide qué puede ver el usuario; un Server Component solo debe ver lo que ese usuario puede ver.
6. Los Client Components no importan casos de uso ni composición; reciben callbacks/actions por props o importan la action del módulo.

Este diseño equivale a la **Data Access Layer** que Next.js recomienda para proyectos nuevos: acceso a datos centralizado, solo en servidor, con autorización y devolviendo DTOs mínimos.

---

## 10. Caché y revalidación

- Las **políticas de caché pertenecen a infraestructura o a la capa de entrega**, nunca al dominio.
- Definir **etiquetas de caché por módulo** en `infrastructure/cache`, con nombres estables y jerárquicos (por módulo y por entidad).
- Las actions de comando invalidan solo las etiquetas afectadas después de que el caso de uso tuvo éxito.
- Cualquier dato cacheado que dependa del usuario, tenant o permisos **debe incluir esa dimensión en su clave**; jamás cachear de forma compartida una respuesta autorizada para un actor concreto.
- En Next.js 16, el modelo recomendado es **Cache Components** (se habilita por configuración). Verificar siempre contra la documentación de la versión instalada antes de proponer directivas o APIs de caché.

---

## 11. Errores, validación y resultados

- **Dos niveles de validación:** transporte (presentación: forma de los datos) y negocio (dominio/aplicación: invariantes y reglas). No duplicar la misma regla en ambos.
- **Errores esperados = valores, no excepciones:** los casos de uso devuelven un `Result` tipado con un catálogo cerrado de errores de negocio (no encontrado, sin permiso, conflicto, regla violada, validación). Las excepciones se reservan para fallos inesperados (infraestructura caída, bug).
- **Un único traductor de errores por canal:** una función de presentación mapea error de negocio → estado de UI/`notFound`/redirección, y otra mapea error de negocio → código HTTP para handlers. Cada mapa vive en un solo lugar.
- Los mensajes visibles al usuario se construyen en presentación; el dominio expone **códigos** de error, no textos de interfaz.
- Los errores inesperados se capturan en `error.tsx`/`global-error.tsx` y se registran mediante el logger de `shared/infrastructure`.

---

## 12. Particularidades de Next.js 16 que condicionan la arquitectura

(Verificar contra la versión real del proyecto.)

- **`proxy.ts`** sustituye a `middleware.ts` (este último queda deprecado durante la migración). Úsalo para **redirecciones optimistas y filtrado liviano**. **Nunca como única autorización:** vuelve a autorizar en el caso de uso/action/handler. (Existió una vulnerabilidad, CVE-2025-29927, que permitía saltarse la autorización implementada solo en middleware en ciertas versiones auto-alojadas: la defensa en profundidad es obligatoria.)
- **APIs de petición asíncronas:** `params`, `searchParams`, `cookies()`, `headers()` y `draftMode()` se esperan con `await`. Lee estos valores **solo en la capa de entrega/presentación** y pásalos ya resueltos como datos a los casos de uso.
- **Cache Components** y la directiva de caché: ver sección 10.
- Las **configuraciones de runtime en tiempo de ejecución** antiguas fueron eliminadas; usa variables de entorno leídas desde infraestructura.
- `server-only` es respetado internamente por Next.js: provoca error de compilación si se importa desde el entorno cliente.

---

## 13. Convenciones de nombres y legibilidad

- **Carpetas y archivos en kebab-case**; tipos/clases en PascalCase; funciones y variables en camelCase.
- Sufijos que revelan el rol: `*.use-case`, `*.repository` (puerto) y `*.repository.<tecnología>` (implementación), `*.gateway`, `*.mapper`, `*.dto`, `*.schema`, `*.view-model`, `*.action`.
- **Puertos** con nombre de negocio; **implementaciones** con el nombre de la tecnología en el sufijo.
- Un archivo = un concepto principal. Evitar archivos «utils» cajón de sastre; si algo es de un módulo, vive en ese módulo.
- **Barrels (`index.ts`) solo en la raíz del módulo** como API pública. No usar barrels internos por capa (rompen el árbol de dependencias y la carga selectiva).
- Funciones cortas, con un solo nivel de abstracción; nombres que describen intención, comentarios que explican el *porqué*, no el *qué*.
- Alias de importación propuestos: uno por módulo y uno para `shared`; prohibido el alias genérico que oculte la capa de origen.

---

## 14. Heurísticas para decidir dónde va algo

Pregúntate en este orden:

1. **¿Es una regla que seguiría siendo verdad sin software?** → dominio.
2. **¿Es «lo que el sistema hace por alguien» (un caso de uso)?** → aplicación.
3. **¿Habla con el mundo exterior (BD, red, SDK, disco, `process.env`)?** → infraestructura.
4. **¿Tiene que ver con pintar, formatear, validar la forma de un formulario o traducir a/desde HTTP/Next?** → presentación.
5. **¿Es solo conectar piezas?** → composition.
6. **¿Es solo mapear URL → pantalla?** → `app/`.
7. **¿Lo usan varios módulos y no contiene negocio?** → `shared`. Si contiene negocio, o es un módulo propio, o se expresa como puerto.

Señales de alarma: un componente que importa un repositorio; un caso de uso que importa `next/headers`; una entidad con decoradores de ORM; una action con un `if` de regla de negocio; un `page.tsx` de más de ~40 líneas efectivas; un tipo de fila de BD llegando a un componente.

---

## 15. Procedimiento para añadir una funcionalidad nueva

1. **Nombrar la intención** («Cancelar pedido») y ubicar su módulo; crear el módulo si no existe con el esqueleto completo.
2. **Dominio:** ajustar o crear entidad/value object/error y, si hace falta, ampliar el puerto de repositorio.
3. **Aplicación:** crear el caso de uso (comando o consulta), sus DTOs de entrada/salida y los puertos adicionales.
4. **Infraestructura:** implementar los puertos nuevos y su mapeo fila ↔ entidad; definir etiquetas de caché si aplica.
5. **Composition:** registrar el caso de uso en la fábrica del módulo.
6. **Presentación:** esquema de entrada, action o view model, y componentes.
7. **Ruta:** crear o ajustar el segmento en `app/` (page/layout/loading/error/not-found) únicamente con orquestación.
8. **Exponer** solo lo necesario en el `index.ts` del módulo.
9. **Pruebas** por capa (sección 16) y **verificación de límites** con lint.
10. **Revisión final** con la lista de la sección 17.

---

## 16. Estrategia de pruebas por capa

| Capa | Tipo de prueba | Dobles |
|---|---|---|
| Dominio | Unitarias puras, rápidas, sin mocks de framework | Ninguno |
| Aplicación | Unitarias de casos de uso con repositorios/puertos en memoria | Implementaciones fake de puertos |
| Infraestructura | Integración contra la tecnología real (BD de pruebas, servidor simulado de terceros) | Contenedores o simuladores |
| Presentación | Pruebas de componentes y view models; actions con casos de uso falsos | Casos de uso falsos |
| Rutas completas | End-to-end de los flujos críticos | Entorno de pruebas completo |

Regla de oro: **la mayor parte de las pruebas debe estar en dominio y aplicación**, porque son las más baratas y estables.

---

## 17. Imposición automática y lista de revisión

**Herramientas recomendadas**
- **Lint de límites arquitectónicos** (por ejemplo el plugin `eslint-plugin-boundaries`): define cada capa como tipo de elemento y qué tipos puede importar cada uno, con reglas que fallan al violar la matriz de la sección 5; activar la regla que obliga a que todo archivo pertenezca a un tipo conocido.
- **Resolución de alias de TypeScript** en el lint para que las importaciones con alias se evalúen correctamente.
- **`server-only`** en toda infraestructura y composición.
- Alternativa o complemento: una herramienta de análisis de grafo de dependencias que detecte ciclos y cruces de capas en CI.
- Regla de CI: el lint de límites y la compilación deben pasar para fusionar cambios.

**Lista de revisión antes de dar algo por terminado**
- [ ] Ningún archivo de dominio/aplicación importa `next/*`, `react`, ORM o SDK.
- [ ] Ninguna `page`/`layout`/`route`/action contiene reglas de negocio.
- [ ] Cada caso de uso tiene una sola intención y devuelve DTO o `Result`.
- [ ] Toda action y handler autentica, autoriza y valida la entrada por sí mismo.
- [ ] Nada de entidades ni modelos de persistencia cruza hacia el cliente.
- [ ] `process.env` solo se lee en infraestructura.
- [ ] Todo módulo de infraestructura/composición declara `server-only`.
- [ ] Ningún módulo importa internals de otro; solo su `index.ts`.
- [ ] Las claves de caché incluyen usuario/tenant cuando el dato depende de ellos.
- [ ] Segmentos nuevos tienen `loading`/`error`/`not-found` donde la UX lo necesita.
- [ ] Los nombres comunican intención y siguen las convenciones de la sección 13.

---

## 18. Antipatrones frecuentes (y su corrección)

| Antipatrón | Corrección |
|---|---|
| Consultar la BD directamente en `page.tsx` «porque es un Server Component» | Mover la consulta a un caso de uso de consulta + repositorio |
| Entidades con decoradores de ORM | Separar entidad de dominio y modelo de persistencia; mapear en infraestructura |
| Server Action con lógica de negocio | Extraer a caso de uso; la action solo adapta |
| Proteger solo en `proxy.ts` | Mantenerlo como filtro optimista y autorizar en el caso de uso/action/handler |
| Carpeta global `components/` con UI de todos los módulos | Mover a `modules/<m>/presentation/components`; dejar en `shared/ui` solo primitivas |
| Carpeta `utils/` o `helpers/` gigante | Reubicar cada pieza en su módulo/capa o en `shared/lib` si es pura |
| `"use client"` en layouts o páginas enteras | Bajar la directiva a la hoja interactiva |
| Route Handler para datos de tu propia UI | Server Component + caso de uso; handler solo para clientes externos |
| Casos de uso que reciben `FormData`, `Request` o `cookies()` | Recibir datos primitivos/DTOs y contexto de actor ya resuelto |
| Barrels internos en cada subcarpeta | Barrel solo en la raíz del módulo |
| Dependencias circulares entre módulos | Introducir un puerto en el consumidor o extraer concepto compartido a `shared/kernel` si es agnóstico |
| Cachear respuestas dependientes del usuario sin incluirlo en la clave | Añadir actor/tenant a la clave o no cachear |

---

## 19. Formato de respuesta cuando se use esta skill

Al proponer o revisar una arquitectura, entrega siempre:

1. **Árbol de carpetas afectado** (solo el subárbol relevante, con la ruta completa de cada archivo nuevo).
2. **Capa y justificación en una línea** por cada archivo o decisión.
3. **Dirección de dependencias** de lo propuesto (qué importa qué).
4. **Riesgos de seguridad o de caché** si el cambio toca autenticación, autorización, datos del usuario o revalidación.
5. **Verificación** con la lista de la sección 17.

Si el proyecto ya existe y se aparta de este esquema, propón una **migración incremental** (módulo por módulo, empezando por el que más cambia), nunca una reescritura total.

---

## 20. Fuentes consultadas

- Documentación oficial de Next.js: *Project structure and organization* (convenciones de archivos, route groups, carpetas privadas, `proxy.ts`, parallel e intercepting routes).
- Documentación oficial de Next.js: *How to think about data security* (Data Access Layer, `server-only`, DTOs, Server Actions como endpoints públicos).
- Guía de buenas prácticas para LLMs alineada con Next.js 16 (APIs de petición asíncronas, Cache Components, variables de entorno).
- OWASP, *Next.js Security Cheat Sheet* (proxy como filtro no suficiente, autorización en cada Server Action, claves de caché con dimensión de usuario).
- Artículos y repositorios de ejemplo de Clean Architecture sobre React/Next.js (separación domain/application/infrastructure/presentation con `app/` como capa de ruteo).
- Documentación de `eslint-plugin-boundaries` (imposición de límites entre capas).

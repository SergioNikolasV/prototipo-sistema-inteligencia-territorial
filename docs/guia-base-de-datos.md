# Guía: base de datos, pruebas y paso a uso real

Orden completo: [preparar](#1-preparación-una-sola-vez) → [cargar catálogos y usuarios](#2-catálogos-y-usuarios) → [arrancar](#3-arrancar-y-comprobar) → [probar](#4-pruebas) → [limpiar](#5-limpieza-para-empezar-a-usar-la-base).

> A 2026-12-07, ni los SQL de `supabase/scripts/` ni las consultas del backend se han ejecutado contra una base real. Si algo falla, copia el mensaje de error **sin claves**.

## Inventario de scripts

| Qué hace | SQL (editor de Supabase) | Python (equivalente) |
|---|---|---|
| Crear las tablas | `supabase/migrations/20261207000000_esquema_inicial.sql` | |
| Municipios, departamentos y alias | `01_catalogos.sql` | `cargar_catalogos` |
| Asignar roles | `02_usuarios.sql` | `registrar_usuario` |
| Datos sintéticos en la base | `03_datos_de_prueba.sql` | |
| Archivos CSV de prueba | | `generar_muestras` |
| Revisar el contenido de la base | `04_verificar.sql` | |
| Probar las consultas del backend | | `verificar_base` |
| Preparar el uso real | `98_preparar_uso_real.sql` | |
| Vaciar las cargas entre pruebas | `99_borrar_datos.sql` | |
| Mantenimiento de catálogos | | `generar_divipola`, `generar_sql_catalogos` |

Los SQL numerados están en `supabase/scripts/`. Donde hay dos columnas llenas, **usa una de las dos**.

Los comandos de Python se ejecutan en PowerShell **dentro de `backend/`**.

## 1. Preparación (una sola vez)

### 1.1 Dependencias

Solo en un equipo nuevo (requiere [`uv`](https://docs.astral.sh/uv/) y `pnpm`). En `backend/`:

```powershell
uv sync
```

Y en la raíz del proyecto:

```powershell
pnpm install
```

### 1.2 Esquema

En Supabase › **SQL Editor**, ejecuta `supabase/migrations/20261207000000_esquema_inicial.sql`. **Una sola vez**: si ya lo hiciste, sáltalo.

### 1.3 Cuentas

En Supabase › **Authentication** › *Users* › *Add user*, con *Auto Confirm User* marcado:

| Correo | Rol que tendrá |
|---|---|
| `admin@ejemplo.test` | Administrador: carga y consulta |
| `analista@ejemplo.test` | Analista: consulta e historial de cargas |
| `directivo@ejemplo.test` | Directivo: consulta |

### 1.4 Claves

El repositorio es **público**: estos dos archivos están ignorados por git y no se comparten.

En `backend/`:

```powershell
Copy-Item .env.example .env
```

Completa en `backend/.env`:

- `DATABASE_URL`: Supabase › **Connect** › *Session pooler* (puerto 5432). Si la contraseña tiene `@ : / # ?`, escríbelos codificados (`@` es `%40`, `#` es `%23`).
- `SUPABASE_URL` y `SUPABASE_ANON_KEY`: **Project Settings** › *API*.

En la raíz, para que la interfaz use el backend:

```powershell
Copy-Item .env.example .env.local
```

## 2. Catálogos y usuarios

**Opción recomendada (SQL)**, en el editor de Supabase y en este orden:

| Paso | Script | Resultado esperado |
|---|---|---|
| 1 | `01_catalogos.sql` | 33 departamentos, 1122 municipios, 13 alias |
| 2 | `02_usuarios.sql` | Las tres cuentas como `registrada` |

**Opción con Python** (hace lo mismo):

```powershell
.\.venv\Scripts\python.exe -m scripts.cargar_catalogos
```

```powershell
.\.venv\Scripts\python.exe -m scripts.registrar_usuario admin@ejemplo.test "Administrador" ADMINISTRADOR
```

Repite el segundo comando para las otras cuentas, con `ANALISTA` y `DIRECTIVO`.

## 3. Arrancar y comprobar

Comprueba las consultas del backend (no deja cambios), en `backend/`:

```powershell
.\.venv\Scripts\python.exe -m scripts.verificar_base
```

**Terminal 1**, en `backend/`:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

`http://localhost:8000/health` debe responder `"database":"up"`.

**Terminal 2**, en la raíz:

```powershell
. $env:USERPROFILE\dev-tools\env.ps1
```

```powershell
pnpm dev
```

La primera línea solo hace falta si usas las herramientas portátiles de `dev-tools`. La aplicación abre en `http://localhost:3000` y debe pedir correo y contraseña. Si muestra un selector de perfil, está en modo demostración: revisa `.env.local` y reinicia.

## 4. Pruebas

Solo datos sintéticos y agregados. Nunca datos de personas.

### 4.1 Probar la carga (recorrido completo)

Genera los archivos, en `backend/`:

```powershell
.\.venv\Scripts\python.exe -m scripts.generar_muestras
```

Entra como administrador y súbelos en **este orden** desde la pantalla ETL, con los CSV de `backend/data/muestras/`:

| Archivo | Tipo | Resultado esperado |
|---|---|---|
| `1_poblacion.csv` | Población víctima | Exitoso, 5097 filas. El mapa sigue «sin dato»: falta la oferta |
| `2_oferta.csv` | Oferta institucional | Exitoso, 18960 filas. El mapa muestra la brecha |
| `3_poblacion_con_errores.csv` | Población víctima | Ajustado: 2 filas aceptadas y 3 rechazadas |
| `4_con_columna_personal.csv` | Población víctima | Falla: se rechaza completo |

Después revisa el mapa, los filtros, una ficha municipal, la pantalla de calidad y el ingreso con los otros dos perfiles (el Directivo no ve ETL).

### 4.2 Atajo para llenar el mapa

Si solo quieres ver datos, ejecuta `03_datos_de_prueba.sql`. No pasa por las validaciones y **se detiene si ya hay datos**.

### 4.3 Revisar y repetir

- `04_verificar.sql` muestra cuántos registros hay y la brecha nacional.
- `99_borrar_datos.sql` vacía las cargas para repetir las pruebas.

## 5. Limpieza para empezar a usar la base

Hazla **antes de subir el primer archivo real**. Una carga solo reemplaza las combinaciones que trae, así que los datos de prueba que no coincidan quedarían mezclados con los reales.

1. **Crea las cuentas reales** en *Authentication*, con contraseñas fuertes. Incluye al menos un administrador.
2. **Asígnales rol** con `02_usuarios.sql`, cambiando correos y nombres **en el editor de Supabase**, no en el archivo del repositorio.
3. **Ejecuta `98_preparar_uso_real.sql`.** Borra cargas, datos y auditoría de las pruebas, reinicia la numeración y quita el rol a las cuentas de prueba. No se puede deshacer; Supabase pedirá confirmación.
4. **Elimina las cuentas `@ejemplo.test`** en *Authentication* › *Users*. Va después del paso 3: antes, la base no lo permite.
5. **Borra los archivos de prueba** locales, en `backend/`:

   ```powershell
   Remove-Item -Recurse -Force .\data\muestras
   ```

6. **Comprueba** con `04_verificar.sql`: 33 departamentos, 1122 municipios, solo tus usuarios, 0 cargas, 0 filas y brecha «sin dato».
7. **Revisa que no se suban claves**, en la raíz: `.env` y `.env.local` no deben aparecer.

   ```powershell
   git status
   ```

Si el paso 3 deja las cuentas de prueba en la lista, es porque no había otro administrador: repite desde el paso 1.

Los catálogos **no** se borran: sirven igual para el uso real.

## 6. Uso normal

- Plantillas de los dos archivos en `contracts/`. Solo se aceptan esas columnas.
- Carga primero población y después oferta. Sin oferta, la brecha es «sin dato».
- Volver a cargar el mismo municipio, año, hecho (y programa) reemplaza el valor anterior.
- Años admitidos: 2023 a 2025.
- Los códigos DIVIPOLA provienen del paquete cartográfico del mapa. Antes de un uso institucional, contrástalos con la publicación oficial del DANE.

## Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| `/health` dice `not_configured` | Falta algún valor en `backend/.env` |
| `/health` dice `down` | `DATABASE_URL` mal copiada o contraseña sin codificar |
| `schema "rni" already exists` | El esquema ya estaba creado: sigue con el paso 2 |
| `relation "rni..." does not exist` | Falta el paso 1.2 |
| Credenciales correctas pero no deja entrar | La cuenta no tiene rol: ejecuta `02_usuarios.sql` |
| Tras un rato pide ingresar de nuevo | La sesión vence; es esperado |

## Mantenimiento de catálogos

Solo si cambia la fuente de municipios. En `backend/`, en este orden:

```powershell
.\.venv\Scripts\python.exe -m scripts.generar_divipola
```

```powershell
.\.venv\Scripts\python.exe -m scripts.generar_sql_catalogos
```

Después vuelve a ejecutar `01_catalogos.sql`.

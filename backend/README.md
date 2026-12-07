# Backend del Sistema de Inteligencia Territorial

API en FastAPI con la misma arquitectura por capas del frontend. Solo la consume el servidor de Next.js.

```
app/modules/{identity,etl,territory,quality}/
  domain/          reglas puras
  application/     casos de uso y puertos
  infrastructure/  PostgreSQL, Supabase Auth, lectura de archivos
  api/             rutas HTTP, sin reglas
app/composition.py une casos de uso con adaptadores
```

## Puesta en marcha

Los comandos se ejecutan dentro de `backend/` y necesitan [`uv`](https://docs.astral.sh/uv/).

1. Instalar dependencias:

   ```powershell
   uv sync
   ```

2. Copiar `.env.example` a `.env` y completar los tres valores desde el panel de Supabase:
   - `DATABASE_URL`: botón **Connect** › *Session pooler* (puerto 5432), con la contraseña de la base.
   - `SUPABASE_URL` y `SUPABASE_ANON_KEY`: **Project Settings** › *API*.

   El repositorio es público: `.env` está ignorado por git y no debe compartirse.

3. El esquema es `../supabase/migrations/`. Si ya lo ejecutaste en el editor SQL, no lo repitas.

Los pasos 4 a 6 pueden hacerse sin consola, pegando en el editor SQL de Supabase los archivos de
`../supabase/scripts/` en orden: `01_catalogos`, `02_usuarios` (con las cuentas ya creadas en
*Authentication*), `03_datos_de_prueba` (opcional) y `04_verificar`. `99_borrar_datos` vacía las cargas.
El orden completo, incluida la limpieza antes del uso real, está en `../docs/guia-base-de-datos.md`.

4. Cargar municipios y departamentos:

   ```powershell
   uv run python -m scripts.cargar_catalogos
   ```

5. Crear las cuentas en Supabase (**Authentication** › *Users* › *Add user*, con *Auto Confirm User*) y asignar su rol
   (`ADMINISTRADOR`, `ANALISTA` o `DIRECTIVO`):

   ```powershell
   uv run python -m scripts.registrar_usuario admin@ejemplo.test "Administrador" ADMINISTRADOR
   ```

6. Comprobar las consultas contra la base (no deja cambios):

   ```powershell
   uv run python -m scripts.verificar_base
   ```

7. Arrancar la API:

   ```powershell
   uv run uvicorn app.main:app --port 8000
   ```

   `http://localhost:8000/health` dice si la base responde y `http://localhost:8000/docs` documenta las rutas.

## Datos de prueba

Solo sintéticos. `uv run python -m scripts.generar_muestras` crea en `data/muestras/` los archivos para cargar,
en orden: población, oferta, un caso con errores y uno con una columna personal que debe rechazarse.

## Verificación

```powershell
uv run pytest
```

```powershell
uv run lint-imports
```

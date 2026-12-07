# Contratos de datos (versión 1)

Plantillas de los dos archivos que acepta la carga. Las cifras de ejemplo son **sintéticas**.

- CSV en UTF-8 (separado por coma o punto y coma) o XLSX; máximo 50 MB.
- Solo se admiten las columnas de la plantilla. Cualquier otra rechaza el archivo completo.
- Números enteros, sin separadores de miles. Fechas `AAAA-MM-DD`. Años 2023 a 2025.
- `codigo_divipola` puede ir vacío si departamento y municipio identifican uno solo.
- Programas: `AYUDA_HUMANITARIA`, `EDUCACION`, `VIVIENDA`, `REPARACION`.
- Hechos: `DESPLAZAMIENTO_FORZADO`, `HOMICIDIO`, `DESAPARICION_FORZADA`, `CONFINAMIENTO`.

El detalle de cada columna está en [`docs/plan-hito-3.md`](../docs/plan-hito-3.md#4-contratos-de-datos) y la regla
ejecutable en `backend/app/modules/etl/domain/contract.py`.

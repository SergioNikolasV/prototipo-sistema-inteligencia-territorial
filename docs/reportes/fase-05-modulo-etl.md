# Reporte · Fase 5 · Módulo `etl`

Plan: `docs/plan-clean-architecture.md`, fase 5. Rama: `main`.

## Resumen

La carga ETL es ahora un módulo completo: el servidor valida, registra la carga y entrega el log de validación. El navegador solo envía el nombre, el peso y el tipo de dataset; **el contenido del archivo no sale del equipo**. El procesamiento sigue siendo simulado.

## Construido

```
src/modules/etl/
  domain/          carga ETL y validación del archivo
  application/     DTOs, puerto EtlRepository, comando processFile y tres consultas
  infrastructure/  repositorio en memoria y datos sintéticos (server-only)
  composition/     une casos de uso y adaptador
  presentation/    tablero y componentes, Server Actions, validación de entrada, view models
```

- El puerto es asíncrono y los casos de uso exigen un actor y devuelven `Result`.
- `processFileAction` valida la forma de la entrada (nombre base, sin caracteres de control, máximo 255) y refresca `/etl`. El caso de uso vuelve a validar extensión, peso y tipo de dataset.
- `PrivacyFootnote` pasó a `shared/ui`, porque también la usa el mapa.
- Se eliminaron `etl.client.ts` y las piezas heredadas de ETL.

Además, en `docs/plan-full-project.md` se reordenó la hoja de ruta (sección 9.1): la base de datos y el login real quedan al final.

## Cambios que se notan

- La carga nueva aparece en el historial y sigue ahí al recargar la página.
- El log de validación se consulta al abrirlo y muestra un estado de espera.
- Los textos de privacidad ahora dicen que se registran nombre, peso y tipo del archivo.

## Verificación

- `pnpm check`: tipos, lint (0 errores, 4 avisos), 82 pruebas y build.
- En el navegador: rechazo de un `.txt`, procesamiento de un CSV ficticio (de 3 a 4 cargas), apertura y cierre del log, y persistencia tras recargar.
- Se revisó lo enviado al servidor: solo `fileName`, `size`, `datasetType` y el identificador de la carga.

## Límites conocidos

- El historial vive en memoria: se pierde al reiniciar el servidor y lo comparten todas las sesiones. Se resuelve con la base de datos (etapa E).
- «2 procesos en cola», el contador del menú y las cifras del aviso de privacidad siguen siendo texto fijo.
- Los 4 avisos de lint son del código del mapa que aún no se ha migrado (fase 6).

## Estado en Git

Esta fase queda **sin commit**, a petición del responsable del repositorio. Mensaje sugerido:

```
refactor(fase-5): módulo etl con procesamiento en servidor y plan reordenado
```

## Siguiente

Fase 6, módulo `territory`: filtros en la URL, búsqueda de municipios y carga del GeoJSON.

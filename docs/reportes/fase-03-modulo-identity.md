# Reporte · Fase 3 · Módulo `identity`

Plan: `docs/plan-clean-architecture.md`, fase 3. Rama: `arquitectura/clean-architecture`.

## Resumen

La sesión pasó de vivir en la memoria del navegador a una cookie que el servidor verifica antes de renderizar la consola. Es el primer módulo vertical y sirve de molde para los siguientes.

> **No es autenticación real.** Cualquiera puede elegir cualquier perfil y la cookie no va firmada ni cifrada. No debe conectarse a datos reales hasta sustituirla por un proveedor de identidad.

## Cambios que se notan

| Antes | Ahora |
|---|---|
| Recargar la página cerraba la sesión | La sesión se conserva |
| La protección era una redirección en el navegador | El servidor verifica en layout y en cada página; `proxy.ts` redirige de forma optimista |
| La sesión no vencía | Vence tras 30 minutos sin peticiones al servidor |
| Las vistas de la consola eran páginas estáticas | Se renderizan en el servidor en cada petición |

## Construido

```
src/modules/identity/
  domain/          roles y tiempo de inactividad
  application/     DTOs, puerto SessionStore, casos de uso (abrir, cerrar, actor actual, perfiles)
  infrastructure/  almacén en cookie (httpOnly, SameSite=Lax, Secure en producción)
  composition/     fábricas; configuración mínima para el proxy
  presentation/    LoginScreen, Server Actions, requireActor
  index.ts         API pública (tipos)
src/proxy.ts
```

Además:

- `Brand` y los iconos GOV.CO pasaron a `shared/ui`.
- Se eliminaron `SessionProvider` y `src/domain/auth/`.
- Dependencia nueva: `server-only`, exigida por la skill.
- `proxy.ts` quedó clasificado en las reglas de límites.

## Verificación

- Tipos, lint (0 errores, 5 avisos; antes 7), 59 pruebas y build.
- En el navegador, sobre el build de producción local:
  - Sin sesión, `/calidad` redirige a `/login`.
  - Al ingresar solo se envía el perfil; ni el correo ni la contraseña salen del navegador.
  - La cookie no es legible desde JavaScript.
  - La sesión sobrevive a recargas y no hay errores de hidratación en las tres vistas.
  - Tras cerrar sesión, `/mapa` redirige a `/login`.
  - Una cookie falsificada con un perfil inexistente termina en `/login`.

Sin comprobar: el vencimiento a los 30 minutos y el atributo `Secure` bajo HTTPS real.

## Supuestos y límites

- **D10:** 30 minutos de inactividad es un valor supuesto.
- La inactividad se mide por peticiones al servidor: interactuar solo con el mapa no renueva el plazo.
- Con la cookie `Secure`, un build de producción servido por HTTP fuera de `localhost` no podrá iniciar sesión.
- Los perfiles todavía **no restringen módulos**: la matriz de permisos corresponde a la fase de identidad de `plan-full-project.md`.
- El plan pide verificar el actor también en cada caso de uso. Los casos de uso de calidad, ETL y territorio lo recibirán al migrar cada módulo (fases 4 a 6).

## Siguiente

Fase 4, módulo `quality` como piloto de datos: DTOs y view models, exportación de auditoría por Server Action y `"use client"` solo en botones y tabla.

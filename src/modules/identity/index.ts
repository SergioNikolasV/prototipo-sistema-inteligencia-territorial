/**
 * API pública del módulo para otros módulos.
 * `getActor` y `getSessionToken` son solo de servidor; desde componentes cliente importa únicamente
 * tipos (`import type`).
 */
export type { ActorDto, RoleDto } from "./application/dto/identity.dto"
export { canUpload, canViewLoads } from "./application/client-rules"
export { getActor, getSessionToken } from "./composition"

/**
 * API pública del módulo para otros módulos.
 * `getActor` es solo de servidor; desde componentes cliente importa únicamente tipos (`import type`).
 */
export type { ActorDto, RoleDto } from "./application/dto/identity.dto"
export { getActor } from "./composition"

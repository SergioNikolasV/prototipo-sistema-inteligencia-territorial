import type { Role } from "../../domain/role"

export type RoleDto = Role

export type ActorDto = {
  role: RoleDto
  displayName: string
}

export type DemoProfilesDto = {
  roles: RoleDto[]
  defaultRole: RoleDto
}

/** `demo`: se elige un perfil sin autenticar. `credentials`: correo y contraseña contra el backend. */
export type SignInModeDto = "demo" | "credentials"

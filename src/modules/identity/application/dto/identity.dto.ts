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

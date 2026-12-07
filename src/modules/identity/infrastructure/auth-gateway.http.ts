import "server-only"
import { ApiError, createApiClient } from "@/shared/infrastructure/api-client"
import { fail, ok } from "@/shared/kernel/result"
import type { ActorDto } from "../application/dto/identity.dto"
import type { AuthGateway } from "../application/ports/auth-gateway"
import type { Role } from "../domain/role"

type ApiRole = "ADMINISTRADOR" | "ANALISTA" | "DIRECTIVO"
type ApiActor = { id: string; name: string; role: ApiRole }

const ROLES_BY_CODE: Record<ApiRole, Role> = {
  ADMINISTRADOR: "Administrador",
  ANALISTA: "Analista Territorial",
  DIRECTIVO: "Directivo",
}

const toActor = (actor: ApiActor): ActorDto => ({ role: ROLES_BY_CODE[actor.role], displayName: actor.name })

const request = createApiClient(async () => null)

export const httpAuthGateway: AuthGateway = {
  async signIn(email, password) {
    try {
      const body = await request<{ access_token: string; actor: ApiActor }>("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      return ok({ token: body.access_token, actor: toActor(body.actor) })
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) return fail("forbidden")
      if (error instanceof ApiError && (error.status === 401 || error.status === 422)) return fail("invalid-credentials")
      throw error
    }
  },

  async findActor(token) {
    try {
      return toActor(await request<ApiActor>("/auth/me", { headers: { Authorization: `Bearer ${token}` } }))
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  },
}

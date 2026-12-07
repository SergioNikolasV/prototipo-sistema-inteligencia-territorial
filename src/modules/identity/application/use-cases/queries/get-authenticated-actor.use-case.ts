import type { ActorDto } from "../../dto/identity.dto"
import type { AuthGateway } from "../../ports/auth-gateway"
import type { SessionStore } from "../../ports/session-store"

export const getAuthenticatedActor =
  (sessions: SessionStore, auth: AuthGateway) => async (): Promise<ActorDto | null> => {
    const token = await sessions.read()
    return token ? auth.findActor(token) : null
  }

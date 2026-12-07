import { isRole, type Role } from "../../../domain/role"
import type { ActorDto } from "../../dto/identity.dto"
import type { SessionStore } from "../../ports/session-store"

/** Nombre ficticio de la persona de demostración. */
const DEMO_DISPLAY_NAME = "Sonia Ospina"

export const demoActor = (role: Role): ActorDto => ({ role, displayName: DEMO_DISPLAY_NAME })

export const getCurrentActor = (sessions: SessionStore) => async (): Promise<ActorDto | null> => {
  const value = await sessions.read()
  return isRole(value) ? demoActor(value) : null
}

import { fail, ok, type Result } from "@/shared/kernel/result"
import { isRole } from "../../../domain/role"
import type { ActorDto } from "../../dto/identity.dto"
import type { SessionStore } from "../../ports/session-store"
import { demoActor } from "../queries/get-current-actor.use-case"

export type StartDemoSessionError = "invalid-role"

/** Abre una sesión de demostración. No autentica a nadie: solo registra el perfil elegido. */
export const startDemoSession =
  (sessions: SessionStore) =>
  async (input: { role: unknown }): Promise<Result<ActorDto, StartDemoSessionError>> => {
    if (!isRole(input.role)) return fail("invalid-role")
    await sessions.write(input.role)
    return ok(demoActor(input.role))
  }

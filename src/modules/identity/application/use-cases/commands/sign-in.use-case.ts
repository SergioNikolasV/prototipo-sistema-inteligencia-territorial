import { fail, ok, type Result } from "@/shared/kernel/result"
import type { ActorDto } from "../../dto/identity.dto"
import type { AuthGateway, SignInError } from "../../ports/auth-gateway"
import type { SessionStore } from "../../ports/session-store"

const MAX_EMAIL = 254
const MAX_PASSWORD = 128

const isText = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.length > 0 && value.length <= max

/** Abre la sesión con credenciales. La sesión guarda el token, nunca la contraseña. */
export const signIn =
  (sessions: SessionStore, auth: AuthGateway) =>
  async (input: { email: unknown; password: unknown }): Promise<Result<ActorDto, SignInError>> => {
    if (!isText(input.email, MAX_EMAIL) || !isText(input.password, MAX_PASSWORD)) return fail("invalid-credentials")
    const result = await auth.signIn(input.email.trim(), input.password)
    if (!result.ok) return fail(result.error)
    await sessions.write(result.value.token)
    return ok(result.value.actor)
  }

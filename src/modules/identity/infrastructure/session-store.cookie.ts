import "server-only"
import { cookies } from "next/headers"
import type { SessionStore } from "../application/ports/session-store"
import { SESSION_COOKIE, sessionCookieOptions } from "./config/session-cookie"

/**
 * Cookie `HttpOnly`. Con backend guarda el token que este emite y vuelve a verificar en cada petición.
 * En modo demostración guarda el perfil elegido, sin firmar: eso NO es autenticación.
 */
export const cookieSessionStore: SessionStore = {
  async read() {
    return (await cookies()).get(SESSION_COOKIE)?.value ?? null
  },
  async write(value) {
    ;(await cookies()).set(SESSION_COOKIE, value, sessionCookieOptions())
  },
  async clear() {
    ;(await cookies()).delete(SESSION_COOKIE)
  },
}

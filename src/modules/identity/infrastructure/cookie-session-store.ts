import "server-only"
import { cookies } from "next/headers"
import type { SessionStore } from "../application/ports/session-store"
import { SESSION_COOKIE, sessionCookieOptions } from "./config/session-cookie"

/**
 * Sesión de DEMOSTRACIÓN: la cookie guarda el perfil sin firmar ni cifrar, y cualquiera puede elegirlo.
 * No es autenticación. Se sustituye por el proveedor real implementando `SessionStore`.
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

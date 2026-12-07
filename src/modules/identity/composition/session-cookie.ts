import "server-only"
/** Lo único que `proxy.ts` necesita del módulo. Sin APIs de petición. */
export { SESSION_COOKIE, sessionCookieOptions } from "../infrastructure/config/session-cookie"

import "server-only"
import { cache } from "react"
import { endSession as endSessionWith } from "../application/use-cases/commands/end-session"
import { startDemoSession as startDemoSessionWith } from "../application/use-cases/commands/start-demo-session"
import { getCurrentActor } from "../application/use-cases/queries/get-current-actor"
import { cookieSessionStore } from "../infrastructure/cookie-session-store"

export { listDemoProfiles } from "../application/use-cases/queries/list-demo-profiles"

/** Memoizado por petición: layout, página y actions comparten una sola lectura. */
export const getActor = cache(getCurrentActor(cookieSessionStore))
export const startDemoSession = startDemoSessionWith(cookieSessionStore)
export const endSession = endSessionWith(cookieSessionStore)

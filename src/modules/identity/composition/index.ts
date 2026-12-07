import "server-only"
import { cache } from "react"
import { env } from "@/shared/infrastructure/env"
import { endSession as endSessionWith } from "../application/use-cases/commands/end-session.use-case"
import { signIn as signInWith } from "../application/use-cases/commands/sign-in.use-case"
import { startDemoSession as startDemoSessionWith } from "../application/use-cases/commands/start-demo-session.use-case"
import { getAuthenticatedActor } from "../application/use-cases/queries/get-authenticated-actor.use-case"
import { getCurrentActor } from "../application/use-cases/queries/get-current-actor.use-case"
import type { SignInModeDto } from "../application/dto/identity.dto"
import { httpAuthGateway } from "../infrastructure/auth-gateway.http"
import { cookieSessionStore } from "../infrastructure/session-store.cookie"

export { listDemoProfiles } from "../application/use-cases/queries/list-demo-profiles.use-case"

export const signInMode: SignInModeDto = env.apiUrl ? "credentials" : "demo"

/** Memoizado por petición: layout, página y actions comparten una sola verificación. */
export const getActor = cache(
  env.apiUrl ? getAuthenticatedActor(cookieSessionStore, httpAuthGateway) : getCurrentActor(cookieSessionStore),
)
export const signIn = signInWith(cookieSessionStore, httpAuthGateway)
export const startDemoSession = startDemoSessionWith(cookieSessionStore)
export const endSession = endSessionWith(cookieSessionStore)
/** Para que los adaptadores de otros módulos llamen al backend en nombre del solicitante. */
export const getSessionToken = () => cookieSessionStore.read()

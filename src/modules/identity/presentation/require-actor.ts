import "server-only"
import { redirect } from "next/navigation"
import type { ActorDto } from "../application/dto/identity.dto"
import { getActor } from "../composition"
import { LOGIN_ROUTE } from "./routes"

/** Verificación de sesión en el servidor para layouts, páginas y actions. */
export async function requireActor(): Promise<ActorDto> {
  const actor = await getActor()
  if (!actor) redirect(LOGIN_ROUTE)
  return actor
}

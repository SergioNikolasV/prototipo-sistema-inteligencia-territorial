"use server"

import { redirect } from "next/navigation"
import { endSession, startDemoSession } from "../../composition"
import { HOME_ROUTE, LOGIN_ROUTE } from "../routes"

export type SignInState = { error: string }

export async function signInAction(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const result = await startDemoSession({ role: formData.get("role") })
  if (!result.ok) return { error: "Selecciona un perfil de demostración válido." }
  redirect(HOME_ROUTE)
}

export async function signOutAction(): Promise<void> {
  await endSession()
  redirect(LOGIN_ROUTE)
}

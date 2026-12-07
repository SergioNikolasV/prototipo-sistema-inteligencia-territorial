"use server"

import { redirect } from "next/navigation"
import type { SignInError } from "../../application/ports/auth-gateway"
import { endSession, signIn, signInMode, startDemoSession } from "../../composition"
import { HOME_ROUTE, LOGIN_ROUTE } from "../routes"

export type SignInState = { error: string }

const MESSAGES: Record<SignInError, string> = {
  "invalid-credentials": "El correo o la contraseña no son correctos.",
  forbidden: "Tu cuenta no tiene un perfil activo en el sistema. Pide acceso a la administración.",
}

async function open(formData: FormData): Promise<string | null> {
  if (signInMode === "demo") {
    const result = await startDemoSession({ role: formData.get("role") })
    return result.ok ? null : "Selecciona un perfil de demostración válido."
  }
  try {
    const result = await signIn({ email: formData.get("email"), password: formData.get("password") })
    return result.ok ? null : MESSAGES[result.error]
  } catch (error) {
    console.error("Fallo al iniciar sesión:", error instanceof Error ? error.message : "desconocido")
    return "El servicio de acceso no está disponible. Intenta de nuevo en unos minutos."
  }
}

export async function signInAction(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const error = await open(formData)
  if (error) return { error }
  redirect(HOME_ROUTE)
}

export async function signOutAction(): Promise<void> {
  await endSession()
  redirect(LOGIN_ROUTE)
}

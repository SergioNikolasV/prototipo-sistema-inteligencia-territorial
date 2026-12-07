"use server"

import { getActor } from "@/modules/identity"
import type { EtlValidationDto } from "../../application/dto/etl.dto"
import type { ValidationLogError } from "../../application/use-cases/queries/get-validation-log.use-case"
import { getValidationLog } from "../../composition"

export type ValidationLogState = { ok: true; rows: EtlValidationDto[] } | { ok: false; message: string }

const LOG_MESSAGES: Record<ValidationLogError, string> = {
  unauthenticated: "Tu sesión venció. Vuelve a iniciar sesión.",
  forbidden: "Tu perfil no puede consultar el log de cargas.",
  "not-found": "La carga ya no está disponible.",
}

export async function getValidationLogAction(loadId: unknown): Promise<ValidationLogState> {
  const actor = await getActor()
  if (typeof loadId !== "string") return { ok: false, message: "La solicitud no es válida." }

  const result = await getValidationLog(actor, loadId)
  return result.ok ? { ok: true, rows: result.value } : { ok: false, message: LOG_MESSAGES[result.error] }
}

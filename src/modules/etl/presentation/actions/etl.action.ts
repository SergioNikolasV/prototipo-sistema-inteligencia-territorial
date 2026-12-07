"use server"

import { revalidatePath } from "next/cache"
import { getActor } from "@/modules/identity"
import type { EtlValidationDto } from "../../application/dto/etl.dto"
import type { ProcessFileError } from "../../application/use-cases/commands/process-file.use-case"
import type { ValidationLogError } from "../../application/use-cases/queries/get-validation-log.use-case"
import { getValidationLog, processFile } from "../../composition"
import { parseProcessFileInput } from "../schemas/process-file.schema"
import { REJECTION_MESSAGES } from "../view-models/etl-messages.view-model"

const SESSION_EXPIRED = "Tu sesión venció. Vuelve a iniciar sesión."
const INVALID_INPUT = "La solicitud no es válida."

export type ProcessFileState = { ok: true; loadId: string } | { ok: false; message: string }
export type ValidationLogState = { ok: true; rows: EtlValidationDto[] } | { ok: false; message: string }

function processMessage(error: ProcessFileError, fileName: string): string {
  if (error === "unauthenticated") return SESSION_EXPIRED
  if (error === "unknown-dataset") return "Selecciona un tipo de dataset válido."
  return REJECTION_MESSAGES[error](fileName)
}

export async function processFileAction(input: unknown): Promise<ProcessFileState> {
  const actor = await getActor()
  const parsed = parseProcessFileInput(input)
  if (!parsed) return { ok: false, message: INVALID_INPUT }

  const result = await processFile(actor, parsed)
  if (!result.ok) return { ok: false, message: processMessage(result.error, parsed.fileName) }

  revalidatePath("/etl")
  return { ok: true, loadId: result.value.id }
}

const LOG_MESSAGES: Record<ValidationLogError, string> = {
  unauthenticated: SESSION_EXPIRED,
  "not-found": "La carga ya no está disponible.",
}

export async function getValidationLogAction(loadId: unknown): Promise<ValidationLogState> {
  const actor = await getActor()
  if (typeof loadId !== "string") return { ok: false, message: INVALID_INPUT }

  const result = await getValidationLog(actor, loadId)
  return result.ok ? { ok: true, rows: result.value } : { ok: false, message: LOG_MESSAGES[result.error] }
}

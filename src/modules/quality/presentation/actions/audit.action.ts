"use server"

import { getActor } from "@/modules/identity"
import type { AuditReportError } from "../../application/use-cases/queries/get-audit-report.use-case"
import { getAuditReport } from "../../composition"
import { toAuditFile } from "../view-models/quality.view-model"

export type AuditExportState = { ok: true; fileName: string; content: string } | { ok: false; message: string }

const MESSAGES: Record<AuditReportError | "invalid-input", string> = {
  unauthenticated: "Tu sesión venció. Vuelve a iniciar sesión para descargar el reporte.",
  "unknown-source": "La fuente solicitada no existe.",
  "invalid-input": "La solicitud del reporte no es válida.",
}

export async function exportAuditAction(source?: unknown): Promise<AuditExportState> {
  const actor = await getActor()
  if (source !== undefined && typeof source !== "string") return { ok: false, message: MESSAGES["invalid-input"] }

  const result = await getAuditReport(actor, { source })
  if (!result.ok) return { ok: false, message: MESSAGES[result.error] }
  return { ok: true, ...toAuditFile(result.value) }
}

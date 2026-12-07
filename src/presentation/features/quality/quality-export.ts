import { qualityActions } from "@/infrastructure/composition/quality.client"
import { toCsv } from "@/shared/lib/csv"
import { downloadCsv } from "@/shared/lib/download-csv"

export function exportAudit(sourceName: string) {
  const body = qualityActions.getAuditReport(sourceName).map((row) => [row.source, row.dimension, row.result, row.date])
  downloadCsv(
    `auditoria-${sourceName.toLowerCase().replaceAll(" ", "-")}.csv`,
    toCsv(["Fuente", "Dimensión", "Resultado", "Fecha de actualización"], body),
  )
}

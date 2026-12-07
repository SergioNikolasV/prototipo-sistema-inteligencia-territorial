import { toCsv } from "@/shared/lib/csv"
import { formatDateTime, formatPercent } from "@/shared/lib/format"
import type { AuditReportDto, QualityDimensionId } from "../../application/dto/quality.dto"

export const DIMENSION_COPY: Record<QualityDimensionId, { label: string; note: string; tone: "blue" | "green" | "amber" }> = {
  completeness: { label: "Completitud", note: "Campos requeridos no nulos", tone: "blue" },
  consistency: { label: "Consistencia DIVIPOLA", note: "Códigos válidos · catálogo DANE", tone: "green" },
  validity: { label: "Validez sintáctica", note: "Formatos estandarizados", tone: "amber" },
}

export function toAuditFile(report: AuditReportDto): { fileName: string; content: string } {
  const measured = report.measuredAt ? formatDateTime(report.measuredAt) : "Sin cargas"
  const rows = report.dimensions.map(({ id, score }) => [report.source, DIMENSION_COPY[id].label, formatPercent(score), measured])
  return {
    fileName: `auditoria-${report.source.toLowerCase().replaceAll(" ", "-")}.csv`,
    content: toCsv(["Fuente", "Dimensión", "Resultado", "Fecha de actualización"], rows),
  }
}

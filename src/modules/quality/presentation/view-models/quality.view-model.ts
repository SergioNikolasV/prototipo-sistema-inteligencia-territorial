import { toCsv } from "@/shared/lib/csv"
import type { AuditReportDto, QualityDimensionId } from "../../application/dto/quality.dto"

export const DIMENSION_COPY: Record<QualityDimensionId, { label: string; note: string; tone: "blue" | "green" | "amber" }> = {
  completeness: { label: "Completitud", note: "Campos requeridos no nulos", tone: "blue" },
  consistency: { label: "Consistencia DIVIPOLA", note: "Códigos válidos · catálogo DANE", tone: "green" },
  validity: { label: "Validez sintáctica", note: "Formatos estandarizados", tone: "amber" },
}

export const formatPercent = (value: number) => value.toLocaleString("es-CO", { maximumFractionDigits: 1 })

export function toAuditFile(report: AuditReportDto): { fileName: string; content: string } {
  const rows = report.dimensions.map(({ id, score }) => [report.source, DIMENSION_COPY[id].label, `${formatPercent(score)}%`, report.measuredAt])
  return {
    fileName: `auditoria-${report.source.toLowerCase().replaceAll(" ", "-")}.csv`,
    content: toCsv(["Fuente", "Dimensión", "Resultado", "Fecha de actualización"], rows),
  }
}

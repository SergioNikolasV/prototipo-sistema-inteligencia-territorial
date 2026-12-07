import type { DepartmentGapSummary } from "@/domain/indicators/indicators"
import { toCsv } from "@/shared/lib/csv"
import { downloadCsv } from "@/shared/lib/download-csv"

export function exportGapSummary(rows: DepartmentGapSummary[]) {
  const body = rows.map((row) => [row.department, row.gap, row.characterizedPeople, row.executedInvestment])
  downloadCsv("resumen-brechas-territoriales.csv", toCsv(["Departamento", "Brecha", "Personas caracterizadas", "Inversión ejecutada"], body))
}

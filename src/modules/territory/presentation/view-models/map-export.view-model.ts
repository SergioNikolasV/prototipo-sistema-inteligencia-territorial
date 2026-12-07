import { toCsv } from "@/shared/lib/csv"
import { downloadCsv } from "@/shared/lib/download-csv"
import type { GapIndicatorDto } from "../../application/dto/territory.dto"
import { breachLabel } from "./breach-palette.view-model"

export const INDICATOR_HEADER = [
  "Código", "Nombre", "Personas caracterizadas", "Necesidad", "Cupos", "Sin cubrir", "Brecha %", "Nivel",
  "Recursos asignados COP", "Recursos ejecutados COP",
]

export const toIndicatorRow = (item: GapIndicatorDto) => [
  item.code, item.name, item.persons, item.need, item.slots, item.uncovered, item.gap, breachLabel(item.level),
  item.assigned, item.executed,
]

export const toIndicatorCsv = (items: GapIndicatorDto[]) => toCsv(INDICATOR_HEADER, items.map(toIndicatorRow))

export function exportDepartments(items: GapIndicatorDto[], year: string | null) {
  const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name, "es-CO"))
  downloadCsv(`brechas-por-departamento-${year ?? "sin-año"}.csv`, toIndicatorCsv(sorted))
}

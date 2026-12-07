import { toCsv } from "@/shared/lib/csv"
import type { GapIndicatorDto, MunicipalityProfileDto } from "../../application/dto/territory.dto"
import { INDICATOR_HEADER, toIndicatorRow } from "./map-export.view-model"

/** Todos los bloques de la ficha en una sola tabla, con la sección como primera columna. */
export function toProfileCsv(profile: MunicipalityProfileDto): string {
  const blocks: Array<[string, GapIndicatorDto[]]> = [
    ["Resumen", [profile.summary]],
    ["Por programa", profile.byProgram],
    ["Por hecho", profile.byEvent],
    ["Por año", profile.trend],
    ["Contexto", [profile.departmentSummary, profile.nation]],
  ]
  const rows = blocks.flatMap(([section, items]) => items.map((item) => [section, ...toIndicatorRow(item)]))
  return toCsv(["Sección", ...INDICATOR_HEADER], rows)
}

import { departmentOf } from "../../application/client-rules"
import type { MunicipalityDto, TerritorialFiltersDto } from "../../application/dto/territory.dto"

/** Texto del aviso «Filtros aplicados». */
export function filterSummary(filters: TerritorialFiltersDto, places: MunicipalityDto[]): string {
  const { department, municipality, year, event, program } = filters
  return [
    department !== "all" ? `Depto. ${places.find((place) => departmentOf(place.code) === department)?.department ?? department}` : null,
    municipality !== "all" ? `Mpio. ${places.find((place) => place.code === municipality)?.name ?? municipality}` : null,
    `Año ${year}`,
    event !== "all" ? `Hecho: ${event}` : null,
    program !== "all" ? `Programa: ${program}` : null,
  ]
    .filter(Boolean)
    .join(" · ")
}

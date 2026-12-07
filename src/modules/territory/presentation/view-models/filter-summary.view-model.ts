import type { FilterCatalogsDto, FilterKeyDto, TerritorialFiltersDto } from "../../application/dto/territory.dto"

const PREFIXES: Record<FilterKeyDto, string> = {
  department: "Depto. ",
  municipality: "Mpio. ",
  year: "Año ",
  event: "Hecho: ",
  program: "Programa: ",
}

/** Texto del aviso «Filtros aplicados». */
export function filterSummary(filters: TerritorialFiltersDto, catalogs: FilterCatalogsDto): string {
  return (Object.keys(PREFIXES) as FilterKeyDto[])
    .filter((key) => key === "year" || filters[key] !== "all")
    .map((key) => PREFIXES[key] + (catalogs[key].find((option) => option.value === filters[key])?.label ?? filters[key]))
    .join(" · ")
}

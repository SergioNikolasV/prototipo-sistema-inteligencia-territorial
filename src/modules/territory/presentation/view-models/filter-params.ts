import { DEFAULT_FILTERS } from "../../application/client-rules"
import type { FilterKeyDto, TerritorialFiltersDto } from "../../application/dto/territory.dto"

/** Nombre de cada filtro en la URL del visor. */
const FILTER_PARAMS: Record<FilterKeyDto, string> = {
  department: "departamento",
  municipality: "municipio",
  year: "anio",
  event: "hecho",
  program: "programa",
}
const KEYS = Object.keys(FILTER_PARAMS) as FilterKeyDto[]
const MAX_VALUE_LENGTH = 80

/** Solo valida la forma; que el valor exista en el catálogo lo decide la aplicación. */
export function parseFilterParams(params: Record<string, string | string[] | undefined>): Partial<TerritorialFiltersDto> {
  const filters: Partial<TerritorialFiltersDto> = {}
  for (const key of KEYS) {
    const raw = params[FILTER_PARAMS[key]]
    const value = Array.isArray(raw) ? raw[0] : raw
    if (value && value.length <= MAX_VALUE_LENGTH) filters[key] = value
  }
  return filters
}

/** El año va siempre: así «aplicar» queda reflejado en la URL aunque no haya otro criterio. */
export function toFilterQuery(filters: TerritorialFiltersDto): string {
  const query = new URLSearchParams()
  for (const key of KEYS) {
    if (key === "year" || filters[key] !== DEFAULT_FILTERS[key]) query.set(FILTER_PARAMS[key], filters[key])
  }
  return query.toString()
}

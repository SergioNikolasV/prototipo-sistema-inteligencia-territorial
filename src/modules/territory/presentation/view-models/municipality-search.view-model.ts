import type { MunicipalityDto } from "../../application/dto/territory.dto"

const MAX_SEARCH_RESULTS = 5
const MIN_QUERY_LENGTH = 2

/** Búsqueda por nombre o código DIVIPOLA sobre la lista ya cargada en el navegador. */
export function searchMunicipalities(places: MunicipalityDto[], query: string): MunicipalityDto[] {
  if (query.trim().length < MIN_QUERY_LENGTH) return []
  const normalized = query.toLocaleLowerCase("es-CO")
  return places
    .filter((place) => place.name.toLocaleLowerCase("es-CO").includes(normalized) || place.code.includes(normalized))
    .slice(0, MAX_SEARCH_RESULTS)
}

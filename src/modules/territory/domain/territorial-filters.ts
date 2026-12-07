import { departmentOf, type DivipolaCode } from "./divipola"
import type { Municipality } from "./municipality"

export type TerritorialFilters = {
  department: string
  municipality: string
  year: string
  event: string
  program: string
}

export type FilterKey = keyof TerritorialFilters

export const DEFAULT_FILTERS: TerritorialFilters = {
  department: "all",
  municipality: "all",
  year: "2025",
  event: "all",
  program: "all",
}

/** Un filtro está activo cuando se aparta de su valor por defecto (el año por defecto no cuenta). */
export function isFilterActive(key: FilterKey, filters: TerritorialFilters): boolean {
  return filters[key] !== DEFAULT_FILTERS[key]
}

export function countActiveFilters(filters: TerritorialFilters): number {
  return (Object.keys(DEFAULT_FILTERS) as FilterKey[]).filter((key) => isFilterActive(key, filters)).length
}

export type FilterOption = {
  value: string
  label: string
}

export type FilterCatalogs = Record<FilterKey, FilterOption[]>

export type FilterOptionCatalogs = Pick<FilterCatalogs, "year" | "event" | "program">

/** Departamentos y municipios salen de la geografía cargada: así el panel y el mapa no divergen. */
export function buildFilterCatalogs(places: Municipality[], options: FilterOptionCatalogs): FilterCatalogs {
  const byName = (a: FilterOption, b: FilterOption) => a.label.localeCompare(b.label, "es-CO")
  const departments = new Map(places.map((place) => [departmentOf(place.code), place.department]))
  return {
    ...options,
    department: [
      { value: DEFAULT_FILTERS.department, label: "Todos los departamentos" },
      ...[...departments].map(([value, label]) => ({ value, label })).sort(byName),
    ],
    municipality: [
      { value: DEFAULT_FILTERS.municipality, label: "Todos los municipios" },
      ...places.map((place) => ({ value: place.code, label: place.name })).sort(byName),
    ],
  }
}

const FILTER_KEYS = Object.keys(DEFAULT_FILTERS) as FilterKey[]

/** Completa los filtros pedidos: lo que no esté en el catálogo vuelve a su valor por defecto. */
export function resolveFilters(requested: Partial<TerritorialFilters>, catalogs: FilterCatalogs): TerritorialFilters {
  const resolved = { ...DEFAULT_FILTERS }
  for (const key of FILTER_KEYS) {
    const value = requested[key]
    if (catalogs[key].some((option) => option.value === value)) resolved[key] = value as string
  }
  return resolved
}

/** Municipio que el visor debe enfocar: el elegido o, si solo hay departamento, el primero de ese departamento. */
export function focusMunicipalityCode(filters: TerritorialFilters, places: Municipality[]): DivipolaCode | null {
  if (filters.municipality !== DEFAULT_FILTERS.municipality) return filters.municipality
  if (filters.department === DEFAULT_FILTERS.department) return null
  return places.find((place) => departmentOf(place.code) === filters.department)?.code ?? null
}

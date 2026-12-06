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

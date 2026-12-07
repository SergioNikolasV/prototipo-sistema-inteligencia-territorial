import type { FilterOptionCatalogs } from "../../domain/territorial-filters"

export interface CatalogRepository {
  /** Catálogos que no salen de la geografía: años, hechos y programas. */
  getCatalogs(): Promise<FilterOptionCatalogs>
}

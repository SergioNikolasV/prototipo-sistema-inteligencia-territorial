import type { FilterCatalogs } from "../../domain/territorial-filters"

export interface CatalogRepository {
  getFilterCatalogs(): Promise<FilterCatalogs>
}

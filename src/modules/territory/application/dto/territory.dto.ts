import type { BreachLevel } from "../../domain/breach-level"
import type { TerritoryBoundaries, TerritoryFeatureProperties } from "../../domain/boundaries"
import type { DivipolaCode } from "../../domain/divipola"
import type { GapIndicator, MunicipalityProfile, TerritoryDashboard } from "../../domain/indicators"
import type { Municipality } from "../../domain/municipality"
import type { FilterCatalogs, FilterKey, TerritorialFilters } from "../../domain/territorial-filters"
import type { TerritoryLayer } from "../../domain/territory-layer"

export type {
  BreachLevel as BreachLevelDto,
  FilterCatalogs as FilterCatalogsDto,
  FilterKey as FilterKeyDto,
  GapIndicator as GapIndicatorDto,
  Municipality as MunicipalityDto,
  MunicipalityProfile as MunicipalityProfileDto,
  TerritorialFilters as TerritorialFiltersDto,
  TerritoryBoundaries as TerritoryBoundariesDto,
  TerritoryDashboard as TerritoryDashboardDto,
  TerritoryFeatureProperties as TerritoryFeaturePropertiesDto,
  TerritoryLayer as TerritoryLayerDto,
}

export type WorkspaceCatalogDto = {
  places: Municipality[]
  catalogs: FilterCatalogs
}

export type MapDashboardDto = {
  /** Filtros ya validados contra el catálogo. */
  filters: TerritorialFilters
  focusCode: DivipolaCode | null
  dashboard: TerritoryDashboard
}

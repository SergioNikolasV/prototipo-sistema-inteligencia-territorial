import type { TerritoryBoundaries, TerritoryFeatureProperties } from "../../domain/boundaries"
import type { DivipolaCode } from "../../domain/divipola"
import type { DepartmentGapSummary, GapTrend, KpiIndicator, NeedVsOffer } from "../../domain/indicators"
import type { Municipality } from "../../domain/municipality"
import type { FilterCatalogs, FilterKey, TerritorialFilters } from "../../domain/territorial-filters"
import type { TerritoryIndicatorIndex } from "../../domain/territory-indicator"
import type { TerritoryLayer } from "../../domain/territory-layer"
import type { BreachLevel } from "../../domain/breach-level"

export type {
  BreachLevel as BreachLevelDto,
  DepartmentGapSummary as DepartmentGapSummaryDto,
  FilterCatalogs as FilterCatalogsDto,
  FilterKey as FilterKeyDto,
  GapTrend as GapTrendDto,
  KpiIndicator as KpiIndicatorDto,
  Municipality as MunicipalityDto,
  NeedVsOffer as NeedVsOfferDto,
  TerritorialFilters as TerritorialFiltersDto,
  TerritoryBoundaries as TerritoryBoundariesDto,
  TerritoryFeatureProperties as TerritoryFeaturePropertiesDto,
  TerritoryIndicatorIndex as TerritoryIndicatorIndexDto,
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
  territoryIndicators: TerritoryIndicatorIndex
  kpis: KpiIndicator[]
  needVsOffer: NeedVsOffer[]
  gapTrend: GapTrend
  gapSummary: DepartmentGapSummary[]
}

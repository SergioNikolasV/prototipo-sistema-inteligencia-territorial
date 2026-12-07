import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import { focusMunicipalityCode, resolveFilters, type TerritorialFilters } from "../../../domain/territorial-filters"
import type { MapDashboardDto } from "../../dto/territory.dto"
import type { CatalogRepository } from "../../ports/catalog-repository"
import type { IndicatorRepository } from "../../ports/indicator-repository"
import type { TerritoryRepository } from "../../ports/territory-repository"

/**
 * Tablero del visor para unos filtros. Con datos de ejemplo, los filtros solo deciden qué
 * municipio enfocar; recalcular las cifras es la tarea F5-05 del plan integral.
 */
export const getMapDashboard =
  (territory: TerritoryRepository, indicators: IndicatorRepository, catalog: CatalogRepository) =>
  async (actor: ActorDto | null, requested: Partial<TerritorialFilters>): Promise<Result<MapDashboardDto, "unauthenticated">> => {
    if (!actor) return fail("unauthenticated")
    const filters = resolveFilters(requested, await catalog.getFilterCatalogs())
    const [places, territoryIndicators, kpis, needVsOffer, gapTrend, gapSummary] = await Promise.all([
      territory.listMunicipalities(),
      indicators.getTerritoryIndicators(),
      indicators.getNationalKpis(),
      indicators.getNeedVsOffer(),
      indicators.getGapTrend(),
      indicators.getDepartmentGapSummary(),
    ])
    return ok({ filters, focusCode: focusMunicipalityCode(filters, places), territoryIndicators, kpis, needVsOffer, gapTrend, gapSummary })
  }

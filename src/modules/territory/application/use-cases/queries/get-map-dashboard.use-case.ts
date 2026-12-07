import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import {
  buildFilterCatalogs,
  focusMunicipalityCode,
  resolveFilters,
  type TerritorialFilters,
} from "../../../domain/territorial-filters"
import type { MapDashboardDto } from "../../dto/territory.dto"
import type { CatalogRepository } from "../../ports/catalog.repository"
import type { IndicatorRepository } from "../../ports/indicator.repository"
import type { TerritoryRepository } from "../../ports/territory.repository"

/** Tablero del visor para unos filtros. */
export const getMapDashboard =
  (territory: TerritoryRepository, indicators: IndicatorRepository, catalog: CatalogRepository) =>
  async (actor: ActorDto | null, requested: Partial<TerritorialFilters>): Promise<Result<MapDashboardDto, "unauthenticated">> => {
    if (!actor) return fail("unauthenticated")
    const [places, options] = await Promise.all([territory.listMunicipalities(), catalog.getCatalogs()])
    const filters = resolveFilters(requested, buildFilterCatalogs(places, options))
    const dashboard = await indicators.getDashboard(filters)
    return ok({ filters, focusCode: focusMunicipalityCode(filters, places), dashboard })
  }

import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import { isDivipolaMunicipality } from "../../../domain/divipola"
import { DEFAULT_FILTERS, resolveFilters } from "../../../domain/territorial-filters"
import type { MunicipalityProfileDto } from "../../dto/territory.dto"
import type { CatalogRepository } from "../../ports/catalog.repository"
import type { IndicatorRepository } from "../../ports/indicator.repository"

export type ProfileError = "unauthenticated" | "not-found"

export const getMunicipalityProfile =
  (indicators: IndicatorRepository, catalog: CatalogRepository) =>
  async (actor: ActorDto | null, code: string, year?: string): Promise<Result<MunicipalityProfileDto, ProfileError>> => {
    if (!actor) return fail("unauthenticated")
    if (!isDivipolaMunicipality(code)) return fail("not-found")
    const { year: years } = await catalog.getCatalogs()
    const resolved = resolveFilters({ year }, { department: [], municipality: [], year: years, event: [], program: [] })
    const profile = await indicators.getMunicipalityProfile(code, resolved.year ?? DEFAULT_FILTERS.year)
    return profile ? ok(profile) : fail("not-found")
  }

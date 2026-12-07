import "server-only"
import { ApiError, type ApiClient } from "@/shared/infrastructure/api-client"
import type { IndicatorRepository } from "../application/ports/indicator.repository"
import type { BreachLevel } from "../domain/breach-level"
import type { GapIndicator } from "../domain/indicators"
import type { TerritorialFilters } from "../domain/territorial-filters"

type ApiLevel = "ALTA" | "MEDIA" | "BAJA" | "SIN_DATO"
export type ApiIndicator = Omit<GapIndicator, "level"> & { level: ApiLevel }

type ApiDashboard = {
  year: number | null
  cutoff: string | null
  municipalities: ApiIndicator[]
  departments: ApiIndicator[]
  summary: ApiIndicator
  by_program: ApiIndicator[]
  trend: ApiIndicator[]
}

type ApiProfile = {
  code: string
  name: string
  department_name: string
  year: number | null
  cutoff: string | null
  summary: ApiIndicator
  by_program: ApiIndicator[]
  by_event: ApiIndicator[]
  trend: ApiIndicator[]
  department: ApiIndicator
  nation: ApiIndicator
}

const LEVELS: Record<ApiLevel, BreachLevel | null> = { ALTA: "high", MEDIA: "medium", BAJA: "low", SIN_DATO: null }

export const toIndicator = ({ level, ...rest }: ApiIndicator): GapIndicator => ({ ...rest, level: LEVELS[level] })

const byCode = (items: ApiIndicator[]) => Object.fromEntries(items.map((item) => [item.code, toIndicator(item)]))

/** Traduce los filtros de la interfaz a los parámetros de la API. «all» significa no filtrar. */
export function toQuery(filters: TerritorialFilters): string {
  return new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== "all")).toString()
}

export class HttpIndicatorRepository implements IndicatorRepository {
  constructor(private readonly request: ApiClient) {}

  async getDashboard(filters: TerritorialFilters) {
    const body = await this.request<ApiDashboard>(`/indicators?${toQuery(filters)}`)
    return {
      year: body.year === null ? null : String(body.year),
      cutoff: body.cutoff,
      municipalities: byCode(body.municipalities),
      departments: byCode(body.departments),
      summary: toIndicator(body.summary),
      byProgram: body.by_program.map(toIndicator),
      trend: body.trend.map(toIndicator),
    }
  }

  async getMunicipalityProfile(code: string, year: string) {
    try {
      const body = await this.request<ApiProfile>(`/municipalities/${code}/profile?${new URLSearchParams({ year })}`)
      return {
        code: body.code,
        name: body.name,
        department: body.department_name,
        year: body.year === null ? null : String(body.year),
        cutoff: body.cutoff,
        summary: toIndicator(body.summary),
        byProgram: body.by_program.map(toIndicator),
        byEvent: body.by_event.map(toIndicator),
        trend: body.trend.map(toIndicator),
        departmentSummary: toIndicator(body.department),
        nation: toIndicator(body.nation),
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  }
}

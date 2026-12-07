import type { MunicipalityProfile, TerritoryDashboard } from "../../domain/indicators"
import type { TerritorialFilters } from "../../domain/territorial-filters"

export interface IndicatorRepository {
  /** El mapa cubre todo el país; departamento y municipio solo acotan resumen y gráficos. */
  getDashboard(filters: TerritorialFilters): Promise<TerritoryDashboard>
  /** `null` si el código no existe. */
  getMunicipalityProfile(code: string, year: string): Promise<MunicipalityProfile | null>
}

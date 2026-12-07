import "server-only"
import type { IndicatorRepository } from "../application/ports/indicator.repository"
import type { TerritoryIndicator, TerritoryIndicatorIndex } from "../domain/territory-indicator"
import { classifyBreach } from "../domain/breach-level"
import { DEPARTMENT_GAP_SUMMARY, GAP_TREND, NATIONAL_KPIS, NEED_VS_OFFER } from "./data/indicators.data"
import { digitSeed } from "./synthetic-seed"

export class MockIndicatorRepository implements IndicatorRepository {
  constructor(private readonly listTerritoryCodes: () => string[]) {}

  async getTerritoryIndicators(): Promise<TerritoryIndicatorIndex> {
    return Object.fromEntries(this.listTerritoryCodes().map((code) => [code, syntheticIndicator(code)]))
  }

  async getNationalKpis() { return NATIONAL_KPIS }
  async getNeedVsOffer() { return NEED_VS_OFFER }
  async getGapTrend() { return GAP_TREND }
  async getDepartmentGapSummary() { return DEPARTMENT_GAP_SUMMARY }
}

/** Datos sintéticos y deterministas por código DIVIPOLA. El nivel de brecha se deriva SIEMPRE del porcentaje. */
export function syntheticIndicator(code: string): TerritoryIndicator {
  const seed = digitSeed(code)
  const uncoveredGap = 10 + ((seed * 7) % 36)
  return {
    breachLevel: classifyBreach(uncoveredGap),
    characterizedVictims: 1840 + seed * 331,
    assignedOffer: 6.3 + (seed % 48) / 10,
    uncoveredGap,
  }
}

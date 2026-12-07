import "server-only"
import type { ApiClient } from "@/shared/infrastructure/api-client"
import type { QualityRepository } from "../application/ports/quality.repository"
import type { QualityScores } from "../domain/quality-index"

type ApiScores = { COMPLETITUD?: number; CONSISTENCIA?: number; VALIDEZ?: number }

type ApiOverview = {
  index: number | null
  change: number | null
  threshold: number
  scores: ApiScores
  sources: Array<{
    code: string
    name: string
    origin: string
    periodicity: string
    updated_at: string | null
    records: number
    scores: ApiScores
  }>
}

export function toScores({ COMPLETITUD, CONSISTENCIA, VALIDEZ }: ApiScores): QualityScores | null {
  if (COMPLETITUD === undefined || CONSISTENCIA === undefined || VALIDEZ === undefined) return null
  return { completeness: COMPLETITUD, consistency: CONSISTENCIA, validity: VALIDEZ }
}

/** El índice lo calcula el backend; aquí solo se traduce. */
export class HttpQualityRepository implements QualityRepository {
  constructor(private readonly request: ApiClient) {}

  async getOverview() {
    const body = await this.request<ApiOverview>("/quality")
    return {
      index: body.index,
      change: body.change,
      minimumThreshold: body.threshold,
      scores: toScores(body.scores),
      sources: body.sources.map((source) => ({
        name: source.name,
        detail: `${source.origin} · ${source.periodicity}`,
        refreshed: source.updated_at,
        records: source.records,
        scores: toScores(source.scores),
        kind: source.code === "OFERTA" ? ("programs" as const) : ("population" as const),
      })),
    }
  }
}

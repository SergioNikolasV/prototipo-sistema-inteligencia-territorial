import type { DataSource } from "../../domain/data-source"
import type { QualityScores } from "../../domain/quality-index"

/** Última medición de calidad: puntajes por dimensión y sus variaciones. */
export type QualitySnapshot = {
  scores: QualityScores
  trends: Record<keyof QualityScores, string>
  globalTrend: string
  measuredAt: string
  minimumThreshold: number
}

export interface QualityRepository {
  listSources(): Promise<DataSource[]>
  getSnapshot(): Promise<QualitySnapshot>
}

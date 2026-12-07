import type { QualityScores } from "./quality-index"

export type DataSourceKind = "population" | "programs" | "divipola"

export type DataSource = {
  name: string
  detail: string
  /** Instante ISO de la última carga publicada. */
  refreshed: string | null
  records: number
  /** `null` mientras la fuente no tenga cargas. */
  scores: QualityScores | null
  kind: DataSourceKind
}

export type QualityOverview = {
  /** Índice global (0–100); `null` sin cargas. */
  index: number | null
  /** Variación frente a la carga anterior, en puntos. */
  change: number | null
  minimumThreshold: number
  scores: QualityScores | null
  sources: DataSource[]
}

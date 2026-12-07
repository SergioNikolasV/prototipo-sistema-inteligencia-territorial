import type { DataSource, DataSourceKind } from "../../domain/data-source"
import type { QualityScores } from "../../domain/quality-index"

export type QualityDimensionId = keyof QualityScores
export type DataSourceDto = DataSource
export type DataSourceKindDto = DataSourceKind

export type QualityDashboardDto = {
  globalIndex: number | null
  minimumThreshold: number
  isHealthy: boolean | null
  change: number | null
  dimensions: { id: QualityDimensionId; score: number | null }[]
  sources: DataSourceDto[]
}

export type AuditReportDto = {
  source: string
  measuredAt: string | null
  dimensions: { id: QualityDimensionId; score: number | null }[]
}

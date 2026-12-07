import type { DataSource, DataSourceKind } from "../../domain/data-source"
import type { QualityScores } from "../../domain/quality-index"

export type QualityDimensionId = keyof QualityScores
export type DataSourceDto = DataSource
export type DataSourceKindDto = DataSourceKind

export type QualityDashboardDto = {
  globalIndex: number
  minimumThreshold: number
  isHealthy: boolean
  globalTrend: string
  dimensions: { id: QualityDimensionId; score: number; trend: string }[]
  sources: DataSourceDto[]
}

export type AuditReportDto = {
  source: string
  measuredAt: string
  dimensions: { id: QualityDimensionId; score: number }[]
}

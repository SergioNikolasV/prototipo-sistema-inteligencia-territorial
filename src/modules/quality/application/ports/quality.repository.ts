import type { QualityOverview } from "../../domain/data-source"

export interface QualityRepository {
  getOverview(): Promise<QualityOverview>
}

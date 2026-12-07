import "server-only"
import type { QualityRepository } from "../application/ports/quality.repository"
import { computeQualityIndex } from "../domain/quality-index"
import { DEMO_SCORES, DEMO_SOURCES } from "./data/quality.data"

export const mockQualityRepository: QualityRepository = {
  getOverview: async () => ({
    index: computeQualityIndex(DEMO_SCORES),
    change: 2.4,
    minimumThreshold: 70,
    scores: DEMO_SCORES,
    sources: DEMO_SOURCES,
  }),
}

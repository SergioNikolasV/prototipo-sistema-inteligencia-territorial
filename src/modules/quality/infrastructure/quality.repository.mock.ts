import "server-only"
import type { QualityRepository } from "../application/ports/quality.repository"
import { DATA_SOURCES, QUALITY_SNAPSHOT } from "./data/quality.data"

export const mockQualityRepository: QualityRepository = {
  listSources: async () => DATA_SOURCES,
  getSnapshot: async () => QUALITY_SNAPSHOT,
}

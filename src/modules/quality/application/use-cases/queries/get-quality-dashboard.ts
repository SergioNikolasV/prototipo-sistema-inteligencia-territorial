import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import { computeQualityIndex } from "../../../domain/quality-index"
import type { QualityDashboardDto, QualityDimensionId } from "../../dto/quality.dto"
import type { QualityRepository } from "../../ports/quality-repository"

export const QUALITY_DIMENSION_IDS: QualityDimensionId[] = ["completeness", "consistency", "validity"]

export const getQualityDashboard =
  (repository: QualityRepository) =>
  async (actor: ActorDto | null): Promise<Result<QualityDashboardDto, "unauthenticated">> => {
    if (!actor) return fail("unauthenticated")

    const [snapshot, sources] = await Promise.all([repository.getSnapshot(), repository.listSources()])
    const globalIndex = computeQualityIndex(snapshot.scores)

    return ok({
      globalIndex,
      minimumThreshold: snapshot.minimumThreshold,
      isHealthy: globalIndex >= snapshot.minimumThreshold,
      globalTrend: snapshot.globalTrend,
      dimensions: QUALITY_DIMENSION_IDS.map((id) => ({ id, score: snapshot.scores[id], trend: snapshot.trends[id] })),
      sources,
    })
  }

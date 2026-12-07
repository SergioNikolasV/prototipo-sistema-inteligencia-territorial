import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import type { QualityDashboardDto, QualityDimensionId } from "../../dto/quality.dto"
import type { QualityRepository } from "../../ports/quality.repository"

export const QUALITY_DIMENSION_IDS: QualityDimensionId[] = ["completeness", "consistency", "validity"]

export const getQualityDashboard =
  (repository: QualityRepository) =>
  async (actor: ActorDto | null): Promise<Result<QualityDashboardDto, "unauthenticated">> => {
    if (!actor) return fail("unauthenticated")

    const { index, change, minimumThreshold, scores, sources } = await repository.getOverview()
    return ok({
      globalIndex: index,
      minimumThreshold,
      isHealthy: index === null ? null : index >= minimumThreshold,
      change,
      dimensions: QUALITY_DIMENSION_IDS.map((id) => ({ id, score: scores?.[id] ?? null })),
      sources,
    })
  }

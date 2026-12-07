import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import type { AuditReportDto } from "../../dto/quality.dto"
import type { QualityRepository } from "../../ports/quality.repository"
import { QUALITY_DIMENSION_IDS } from "./get-quality-dashboard.use-case"

export const GLOBAL_REPORT = "reporte-global"

export type AuditReportError = "unauthenticated" | "unknown-source"

/** Sin `source` genera el reporte global; con `source` exige que la fuente exista. */
export const getAuditReport =
  (repository: QualityRepository) =>
  async (actor: ActorDto | null, input: { source?: string }): Promise<Result<AuditReportDto, AuditReportError>> => {
    if (!actor) return fail("unauthenticated")

    const { source } = input
    if (source !== undefined && !(await repository.listSources()).some(({ name }) => name === source)) {
      return fail("unknown-source")
    }

    const { scores, measuredAt } = await repository.getSnapshot()
    return ok({
      source: source ?? GLOBAL_REPORT,
      measuredAt,
      dimensions: QUALITY_DIMENSION_IDS.map((id) => ({ id, score: scores[id] })),
    })
  }

import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import type { AuditReportDto } from "../../dto/quality.dto"
import type { QualityRepository } from "../../ports/quality.repository"
import { QUALITY_DIMENSION_IDS } from "./get-quality-dashboard.use-case"

export const GLOBAL_REPORT = "reporte-global"

export type AuditReportError = "unauthenticated" | "unknown-source"

/** Sin `source` genera el reporte global; con `source` exige que la fuente exista y usa sus puntajes. */
export const getAuditReport =
  (repository: QualityRepository) =>
  async (actor: ActorDto | null, input: { source?: string }): Promise<Result<AuditReportDto, AuditReportError>> => {
    if (!actor) return fail("unauthenticated")

    const overview = await repository.getOverview()
    const source = overview.sources.find(({ name }) => name === input.source)
    if (input.source !== undefined && !source) return fail("unknown-source")

    const scores = source ? source.scores : overview.scores
    const dates = (source ? [source] : overview.sources).flatMap(({ refreshed }) => (refreshed ? [refreshed] : []))
    return ok({
      source: source?.name ?? GLOBAL_REPORT,
      measuredAt: dates.sort().at(-1) ?? null,
      dimensions: QUALITY_DIMENSION_IDS.map((id) => ({ id, score: scores?.[id] ?? null })),
    })
  }

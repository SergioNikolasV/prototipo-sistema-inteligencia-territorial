import { canViewLoads, type ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import type { EtlValidationDto } from "../../dto/etl.dto"
import type { EtlRepository } from "../../ports/etl.repository"

export type ValidationLogError = "unauthenticated" | "forbidden" | "not-found"

export const getValidationLog =
  (repository: EtlRepository) =>
  async (actor: ActorDto | null, loadId: string): Promise<Result<EtlValidationDto[], ValidationLogError>> => {
    if (!actor) return fail("unauthenticated")
    if (!canViewLoads(actor.role)) return fail("forbidden")
    const load = await repository.findLoad(loadId)
    if (!load) return fail("not-found")
    return ok(await repository.getValidationLog(load))
  }

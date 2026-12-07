import { canUpload, canViewLoads, type ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import type { EtlWorkspaceDto } from "../../dto/etl.dto"
import type { EtlRepository } from "../../ports/etl.repository"

export const getEtlWorkspace =
  (repository: EtlRepository) =>
  async (actor: ActorDto | null): Promise<Result<EtlWorkspaceDto, "unauthenticated" | "forbidden">> => {
    if (!actor) return fail("unauthenticated")
    if (!canViewLoads(actor.role)) return fail("forbidden")
    const [loads, datasetTypes] = await Promise.all([repository.listLoads(), repository.listDatasetTypes()])
    return ok({ loads, datasetTypes, canUpload: canUpload(actor.role) })
  }

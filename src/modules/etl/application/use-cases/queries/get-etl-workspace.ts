import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import type { EtlWorkspaceDto } from "../../dto/etl.dto"
import type { EtlRepository } from "../../ports/etl-repository"

export const getEtlWorkspace =
  (repository: EtlRepository) =>
  async (actor: ActorDto | null): Promise<Result<EtlWorkspaceDto, "unauthenticated">> => {
    if (!actor) return fail("unauthenticated")
    const [loads, datasetTypes] = await Promise.all([repository.listLoads(), repository.listDatasetTypes()])
    return ok({ loads, datasetTypes })
  }

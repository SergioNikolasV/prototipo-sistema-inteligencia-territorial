import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import { validateEtlFile, type EtlFileRejection } from "../../../domain/etl-load"
import type { EtlLoadDto, ProcessFileInput } from "../../dto/etl.dto"
import type { EtlRepository } from "../../ports/etl-repository"

export type ProcessFileError = "unauthenticated" | "unknown-dataset" | EtlFileRejection

export const processFile =
  (repository: EtlRepository) =>
  async (actor: ActorDto | null, input: ProcessFileInput): Promise<Result<EtlLoadDto, ProcessFileError>> => {
    if (!actor) return fail("unauthenticated")

    const validation = validateEtlFile({ name: input.fileName, size: input.size })
    if (!validation.valid) return fail(validation.reason)

    const datasetTypes = await repository.listDatasetTypes()
    if (!datasetTypes.some((type) => type.value === input.datasetType)) return fail("unknown-dataset")

    return ok(await repository.registerLoad({ fileName: input.fileName, datasetType: input.datasetType }))
  }

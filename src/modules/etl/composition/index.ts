import "server-only"
import { processFile as processFileWith } from "../application/use-cases/commands/process-file.use-case"
import { getEtlWorkspace as getEtlWorkspaceWith } from "../application/use-cases/queries/get-etl-workspace.use-case"
import { getValidationLog as getValidationLogWith } from "../application/use-cases/queries/get-validation-log.use-case"
import { inMemoryEtlRepository } from "../infrastructure/etl.repository.memory"

export const getEtlWorkspace = getEtlWorkspaceWith(inMemoryEtlRepository)
export const getValidationLog = getValidationLogWith(inMemoryEtlRepository)
export const processFile = processFileWith(inMemoryEtlRepository)

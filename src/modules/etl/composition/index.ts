import "server-only"
import { processFile as processFileWith } from "../application/use-cases/commands/process-file"
import { getEtlWorkspace as getEtlWorkspaceWith } from "../application/use-cases/queries/get-etl-workspace"
import { getValidationLog as getValidationLogWith } from "../application/use-cases/queries/get-validation-log"
import { inMemoryEtlRepository } from "../infrastructure/in-memory-etl.repository"

export const getEtlWorkspace = getEtlWorkspaceWith(inMemoryEtlRepository)
export const getValidationLog = getValidationLogWith(inMemoryEtlRepository)
export const processFile = processFileWith(inMemoryEtlRepository)

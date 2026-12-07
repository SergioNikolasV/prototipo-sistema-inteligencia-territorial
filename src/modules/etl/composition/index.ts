import "server-only"
import { getSessionToken } from "@/modules/identity"
import { createApiClient } from "@/shared/infrastructure/api-client"
import { env } from "@/shared/infrastructure/env"
import { processFile as processFileWith } from "../application/use-cases/commands/process-file.use-case"
import { getEtlWorkspace as getEtlWorkspaceWith } from "../application/use-cases/queries/get-etl-workspace.use-case"
import { getValidationLog as getValidationLogWith } from "../application/use-cases/queries/get-validation-log.use-case"
import { HttpEtlRepository } from "../infrastructure/etl.repository.http"
import { inMemoryEtlRepository } from "../infrastructure/etl.repository.memory"

const repository = env.apiUrl ? new HttpEtlRepository(createApiClient(getSessionToken)) : inMemoryEtlRepository

export const isDemoData = !env.apiUrl
export const getEtlWorkspace = getEtlWorkspaceWith(repository)
export const getValidationLog = getValidationLogWith(repository)
export const processFile = processFileWith(repository)

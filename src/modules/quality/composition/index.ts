import "server-only"
import { getSessionToken } from "@/modules/identity"
import { createApiClient } from "@/shared/infrastructure/api-client"
import { env } from "@/shared/infrastructure/env"
import { getAuditReport as getAuditReportWith } from "../application/use-cases/queries/get-audit-report.use-case"
import { getQualityDashboard as getQualityDashboardWith } from "../application/use-cases/queries/get-quality-dashboard.use-case"
import { HttpQualityRepository } from "../infrastructure/quality.repository.http"
import { mockQualityRepository } from "../infrastructure/quality.repository.mock"

const repository = env.apiUrl ? new HttpQualityRepository(createApiClient(getSessionToken)) : mockQualityRepository

export const isDemoData = !env.apiUrl
export const getQualityDashboard = getQualityDashboardWith(repository)
export const getAuditReport = getAuditReportWith(repository)

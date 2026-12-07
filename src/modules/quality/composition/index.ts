import "server-only"
import { getAuditReport as getAuditReportWith } from "../application/use-cases/queries/get-audit-report.use-case"
import { getQualityDashboard as getQualityDashboardWith } from "../application/use-cases/queries/get-quality-dashboard.use-case"
import { mockQualityRepository } from "../infrastructure/quality.repository.mock"

export const getQualityDashboard = getQualityDashboardWith(mockQualityRepository)
export const getAuditReport = getAuditReportWith(mockQualityRepository)

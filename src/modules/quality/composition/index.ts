import "server-only"
import { getAuditReport as getAuditReportWith } from "../application/use-cases/queries/get-audit-report"
import { getQualityDashboard as getQualityDashboardWith } from "../application/use-cases/queries/get-quality-dashboard"
import { mockQualityRepository } from "../infrastructure/mock-quality.repository"

export const getQualityDashboard = getQualityDashboardWith(mockQualityRepository)
export const getAuditReport = getAuditReportWith(mockQualityRepository)

import { GovChartPieIcon, GovDollarCircleIcon, GovUsersIcon, type GovIcon } from "@/shared/ui/govco-icons"
import type { Kpi } from "./kpis.view-model"

/** Resolución de íconos en presentación: el dominio solo expone identificadores. */
export const KPI_ICONS: Record<Kpi["id"], GovIcon> = {
  "uncovered-gap": GovChartPieIcon,
  "characterized-population": GovUsersIcon,
  "executed-investment": GovDollarCircleIcon,
}

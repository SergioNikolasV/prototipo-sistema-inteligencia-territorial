import {
  GovActivityIcon,
  GovChartPieIcon,
  GovDollarCircleIcon,
  GovUsersIcon,
  type GovIcon,
} from "@/shared/ui/govco-icons"

/** Resolución de íconos en presentación: el dominio solo expone identificadores. */
export const KPI_ICONS: Record<string, GovIcon> = {
  "uncovered-gap": GovChartPieIcon,
  "characterized-population": GovUsersIcon,
  "executed-investment": GovDollarCircleIcon,
}

export const iconForKpi = (id: string): GovIcon => KPI_ICONS[id] ?? GovActivityIcon
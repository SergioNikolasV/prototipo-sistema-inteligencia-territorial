import type { MetricCardData } from "@/shared/ui/metric-card"
import { formatMoney, formatNumber, formatPercent } from "@/shared/lib/format"
import type { GapIndicatorDto, TerritoryDashboardDto } from "../../application/dto/territory.dto"
import { breachLabel } from "./breach-palette.view-model"

export type Kpi = MetricCardData & { id: "uncovered-gap" | "characterized-population" | "executed-investment" }

const points = (value: number) => `${Math.abs(value).toLocaleString("es-CO", { maximumFractionDigits: 1 })} pp`

/** Variación de la brecha frente al año anterior, si ambos tienen dato. */
export function gapChange(trend: GapIndicatorDto[], year: string | null): string | undefined {
  const index = trend.findIndex((item) => item.code === year)
  const current = trend[index]?.gap
  const previous = trend[index - 1]?.gap
  if (current === undefined || current === null || previous === undefined || previous === null) return undefined
  if (current === previous) return "Sin cambio"
  return `${current > previous ? "Sube" : "Baja"} ${points(current - previous)}`
}

export function buildKpis({ summary, trend, year }: TerritoryDashboardDto): Kpi[] {
  const executedShare = summary.assigned > 0 ? Math.round((1000 * summary.executed) / summary.assigned) / 10 : null
  return [
    {
      id: "uncovered-gap",
      label: "Brecha no cubierta",
      value: formatPercent(summary.gap),
      note: summary.gap === null ? "Falta población u oferta cargada" : `Nivel ${breachLabel(summary.level).toLowerCase()} · ${year}`,
      tone: "red",
      trend: gapChange(trend, year),
    },
    {
      id: "characterized-population",
      label: "Población caracterizada",
      value: formatNumber(summary.persons ?? 0),
      note: "Personas · agregado",
      tone: "blue",
    },
    {
      id: "executed-investment",
      label: "Inversión ejecutada",
      value: formatMoney(summary.executed),
      note: executedShare === null ? "Sin recursos informados" : `${formatPercent(executedShare)} de ${formatMoney(summary.assigned)} asignados`,
      tone: "green",
    },
  ]
}

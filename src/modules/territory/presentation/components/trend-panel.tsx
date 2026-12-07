import { formatPercent } from "@/shared/lib/format"
import type { GapIndicatorDto } from "../../application/dto/territory.dto"
import { gapChange } from "../view-models/kpis.view-model"

/** Evolución anual: los datos se cargan por año. */
export function TrendPanel({ trend, year }: { trend: GapIndicatorDto[]; year: string | null }) {
  const current = trend.find((item) => item.code === year)
  const change = gapChange(trend, year)
  const max = Math.max(1, ...trend.map((item) => item.gap ?? 0))
  const description = trend.map((item) => `${item.code}: ${formatPercent(item.gap)}`).join(", ")
  return (
    <section className="panel trend-panel">
      <div className="panel-header"><div><h2>Evolución de la brecha</h2><p>Brecha no cubierta por año</p></div></div>
      <div className="trend-callout">
        <div><span>Brecha {year}</span><strong>{formatPercent(current?.gap ?? null)}</strong></div>
        {change && <span className="trend-pill">{change}</span>}
      </div>
      <div className="sparkline" aria-label={description || "Sin datos cargados"} role="img">
        {trend.map((item) => (
          <div className="sparkline-column" key={item.code} title={`${item.code}: ${formatPercent(item.gap)}`}>
            <span style={{ height: `${(100 * (item.gap ?? 0)) / max}%` }} />
          </div>
        ))}
      </div>
      <div className="sparkline-labels">{trend.map((item) => <span key={item.code}>{item.code}</span>)}</div>
      <div className="trend-foot"><span>{description || "Aún no hay cargas publicadas"}</span></div>
    </section>
  )
}

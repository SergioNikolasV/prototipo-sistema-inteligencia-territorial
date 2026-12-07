import { formatNumber } from "@/shared/lib/format"
import type { GapIndicatorDto } from "../../application/dto/territory.dto"

const AXIS_TICKS = [100, 75, 50, 25, 0]

export function ComparativeChart({ data, year }: { data: GapIndicatorDto[]; year: string | null }) {
  const max = Math.max(1, ...data.flatMap((item) => [item.need, item.slots]))
  const height = (value: number) => `${(100 * value) / max}%`
  return (
    <section className="panel chart-panel" aria-labelledby="chart-title">
      <div className="panel-header"><div><h2 id="chart-title">Necesidad vs. oferta asignada</h2><p>Personas con necesidad y cupos por programa</p></div></div>
      <div className="chart-legend"><span><i className="legend-dot need-dot" /> Necesidad</span><span><i className="legend-dot offer-dot" /> Cupos asignados</span><span className="chart-unit">% del mayor valor · {year}</span></div>
      <div className="bar-chart" role="img" aria-label="Gráfico de barras de necesidad frente a cupos asignados por programa">
        <div className="chart-axis">{AXIS_TICKS.map((tick) => <span key={tick}>{tick}</span>)}</div>
        <div className="chart-plot">
          {AXIS_TICKS.map((n) => <div className="chart-grid-line" key={n}><span /></div>)}
          {data.map((item) => {
            const text = `${item.name}: necesidad ${formatNumber(item.need)}, cupos ${formatNumber(item.slots)}`
            return (
              <div className="bar-group" key={item.code} aria-label={text} title={text}>
                <div className="bars"><span className="bar need-bar" style={{ height: height(item.need) }} /><span className="bar offer-bar" style={{ height: height(item.slots) }} /></div>
                <span className="bar-label">{item.name}</span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

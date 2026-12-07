import type { CSSProperties } from "react"
import { GovAwardIcon, GovCheckCircleIcon } from "@/shared/ui/govco-icons"
import type { QualityDashboardDto } from "../../application/dto/quality.dto"
import { formatPercent } from "@/shared/lib/format"

export function QualityOverviewPanel({ data }: { data: QualityDashboardDto }) {
  const { globalIndex, minimumThreshold, isHealthy, change } = data
  const index = globalIndex ?? 0
  const gaugeStyle = { "--gauge-deg": `${index * 3.6}deg` } as CSSProperties
  const barStyle = { "--quality-index": `${index}%` } as CSSProperties
  const status = isHealthy === null ? "Sin cargas" : isHealthy ? "Saludable" : "Bajo el umbral"
  const points = change === null ? null : `${change > 0 ? "+" : ""}${change.toLocaleString("es-CO")} pp frente a la carga anterior`
  return (
    <section className="quality-overview" style={barStyle}>
      <div className="panel quality-score-panel">
        <div className="quality-score-copy">
          <span className="eyebrow">SALUD GLOBAL DE FUENTES</span>
          <h2>Índice de calidad</h2>
          <p>Resultado agregado de las fuentes con cargas publicadas.</p>
          <div className="quality-score-meta">
            <span className="quality-score-badge"><GovCheckCircleIcon size={14} /> {status}</span>
            {points && <span>{points}</span>}
          </div>
        </div>
        <div className="quality-gauge-wrap">
          <div className="quality-gauge" style={gaugeStyle} role="meter" aria-label="Índice global de calidad" aria-valuenow={index} aria-valuemin={0} aria-valuemax={100}>
            <div className="gauge-center">
              <strong>{globalIndex === null ? "—" : formatPercent(globalIndex)}</strong>
              <small>Índice global</small>
            </div>
          </div>
          <div className="gauge-scale"><span>0</span><span>100</span></div>
        </div>
      </div>

      <div className="quality-side-note">
        <div className="quality-note-icon"><GovAwardIcon size={19} /></div>
        <div>
          <strong>Umbral institucional</strong>
          <p>
            {isHealthy === null
              ? "Aún no hay cargas para medir la calidad."
              : `El índice está ${isHealthy ? "por encima" : "por debajo"} del mínimo del ${minimumThreshold}%.`}
          </p>
        </div>
        <div className="quality-note-bar"><span /></div>
        <div className="quality-note-foot"><span>Umbral mínimo</span><strong>{minimumThreshold}%</strong></div>
      </div>
    </section>
  )
}
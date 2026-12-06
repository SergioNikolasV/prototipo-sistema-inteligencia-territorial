import type { CSSProperties } from "react"
import type { QualityOverview } from "@/domain/quality/data-source"
import { GovAwardIcon, GovCheckCircleIcon } from "../../shared/govco-icons"

const formatPercent = (value: number) => value.toLocaleString("es-CO", { maximumFractionDigits: 1 })

export function QualityOverviewPanel({ overview }: { overview: QualityOverview }) {
  const { globalIndex, minimumThreshold } = overview
  const isHealthy = globalIndex >= minimumThreshold
  const gaugeStyle = { "--gauge-deg": `${globalIndex * 3.6}deg` } as CSSProperties
  const barStyle = { "--quality-index": `${globalIndex}%` } as CSSProperties
  return (
    <section className="quality-overview" style={barStyle}>
      <div className="panel quality-score-panel">
        <div className="quality-score-copy">
          <span className="eyebrow">SALUD GLOBAL DE FUENTES</span>
          <h2>Índice de calidad</h2>
          <p>Resultado agregado de las fuentes activas en la Red Nacional de Información.</p>
          <div className="quality-score-meta">
            <span className="quality-score-badge"><GovCheckCircleIcon size={14} /> {isHealthy ? "Saludable" : "Bajo el umbral"}</span>
            <span>+2,4 pp vs. trimestre anterior</span>
          </div>
        </div>
        <div className="quality-gauge-wrap">
          <div className="quality-gauge" style={gaugeStyle} role="meter" aria-label="Índice global de calidad" aria-valuenow={globalIndex} aria-valuemin={0} aria-valuemax={100}>
            <div className="gauge-center">
              <strong>{formatPercent(globalIndex)}<span>%</span></strong>
              <small>Índice global</small>
            </div>
          </div>
          <div className="gauge-scale"><span>0</span><span>100</span></div>
        </div>
      </div>

      <div className="quality-side-note">
        <div className="quality-note-icon"><GovAwardIcon size={19} /></div>
        <div>
          <strong>Estabilidad sostenida</strong>
          <p>Las fuentes integradas mantienen un nivel de calidad por encima del umbral institucional del {minimumThreshold}%.</p>
        </div>
        <div className="quality-note-bar"><span /></div>
        <div className="quality-note-foot"><span>Umbral mínimo</span><strong>{minimumThreshold}%</strong></div>
      </div>
    </section>
  )
}
"use client"

import { useCallback, useState } from "react"
import {
  GovAngleRightIcon,
  GovArrowRightIcon,
  GovCheckCircleIcon,
  GovCloseIcon,
  GovDownloadIcon,
  GovLayersIcon,
  GovMapMarkerIcon,
  GovZoomInIcon,
  GovZoomOutIcon,
} from "@/shared/ui/govco-icons"
import { GovInfoTooltip } from "@/shared/ui/gov-info-tooltip"
import { MetricCard } from "@/shared/ui/metric-card"
import { PageHeading } from "@/shared/ui/page-heading"
import { PrivacyFootnote } from "@/shared/ui/privacy-footnote"
import { DEFAULT_MUNICIPALITY_CODE } from "../../application/client-rules"
import type { MapDashboardDto, TerritoryLayerDto } from "../../application/dto/territory.dto"
import { BREACH_COLORS } from "../view-models/breach-palette.view-model"
import { filterSummary } from "../view-models/filter-summary.view-model"
import { iconForKpi } from "../view-models/kpi-icons.view-model"
import { exportGapSummary } from "../view-models/map-export.view-model"
import ColombiaMap from "./colombia-map"
import { ComparativeChart } from "./comparative-chart"
import { useTerritoryWorkspace } from "./territory-workspace"
import { TrendPanel } from "./trend-panel"

const ZOOM = { min: 0.76, max: 1.5, step: 0.12 }

export type MapViewProps = MapDashboardDto & {
  /** La URL trae filtros: se pidió aplicarlos. */
  isApplied: boolean
}

export function MapView({ filters, focusCode, isApplied, territoryIndicators, kpis, needVsOffer, gapTrend, gapSummary }: MapViewProps) {
  const { places, searchCode, revision } = useTerritoryWorkspace()
  const [layer, setLayer] = useState<TerritoryLayerDto>("municipality")
  const [zoom, setZoom] = useState(1)
  const [gestureScale, setGestureScale] = useState(1)
  const [resetSignal, setResetSignal] = useState(0)
  const [selectedCode, setSelectedCode] = useState(focusCode ?? DEFAULT_MUNICIPALITY_CODE)
  const [mapInteracted, setMapInteracted] = useState(focusCode !== null)
  const [noteDismissed, setNoteDismissed] = useState(false)
  const handleSelect = useCallback((code: string) => {
    setSelectedCode(code)
    setMapInteracted(true)
  }, [])

  const selected = selectedCode
    ? places.find((place) => place.code === selectedCode) ??
      places.find((place) => place.code === DEFAULT_MUNICIPALITY_CODE) ??
      places[0]
    : undefined
  const selectedIndicator = selected ? territoryIndicators[selected.code] : undefined

  // Aplicar o limpiar filtros mueve la selección (ajuste de estado durante el render).
  const filterKey = [revision, isApplied, ...Object.values(filters)].join("|")
  const [syncedFilterKey, setSyncedFilterKey] = useState(filterKey)
  if (filterKey !== syncedFilterKey) {
    setSyncedFilterKey(filterKey)
    setNoteDismissed(false)
    if (!isApplied) {
      setSelectedCode(DEFAULT_MUNICIPALITY_CODE)
      setMapInteracted(false)
    } else if (focusCode) {
      setSelectedCode(focusCode)
      setMapInteracted(true)
    }
  }

  const [syncedSearchCode, setSyncedSearchCode] = useState("")
  if (searchCode !== syncedSearchCode) {
    setSyncedSearchCode(searchCode)
    if (searchCode) {
      setSelectedCode(searchCode)
      setMapInteracted(true)
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="PLATAFORMA DE ANÁLISIS"
        title="Visor territorial"
        description="Brechas entre población víctima caracterizada y oferta institucional."
        right={
          <>
            <span className="live-meta">
              <span className="status-pulse" /> Corte de información · 30 sep 2025
            </span>
            <button className="outline-button export-button" type="button" onClick={() => exportGapSummary(gapSummary)}>
              <GovDownloadIcon size={16} /> Exportar
            </button>
          </>
        }
      />
      {isApplied && !noteDismissed && (
        <div className="filter-applied-note" role="status" aria-live="polite">
          <GovCheckCircleIcon size={16} /> Filtros aplicados ({filterSummary(filters, places)})
          <button type="button" onClick={() => setNoteDismissed(true)} aria-label="Descartar aviso de filtros">
            <GovCloseIcon size={14} />
          </button>
        </div>
      )}
      <div className="map-section-head">
        <div>
          <h2>Distribución geográfica de brechas</h2>
          <p>Selecciona un municipio o usa los íconos de información (i) para conocer cada indicador.</p>
        </div>
        <span className="data-demo-label">
          <span /> Datos agregados de demostración
        </span>
      </div>
      <section className="map-card" aria-label="Mapa interactivo de brechas municipales de Colombia">
        <div className="map-toolbar">
          <div className="map-breadcrumb">
            <GovMapMarkerIcon size={15} />
            <span>Colombia</span>
            <GovAngleRightIcon size={14} />
            <strong>{layer === "municipality" ? "Municipal" : "Departamental"}</strong>
          </div>
          <div className="layer-switch" role="group" aria-label="Escala territorial">
            <button
              type="button"
              className={layer === "department" ? "selected" : ""}
              onClick={() => setLayer("department")}
              aria-pressed={layer === "department"}
            >
              Departamento
            </button>
            <button
              type="button"
              className={layer === "municipality" ? "selected" : ""}
              onClick={() => setLayer("municipality")}
              aria-pressed={layer === "municipality"}
            >
              Municipio
            </button>
          </div>
          <div className="zoom-tools">
            <button
              type="button"
              onClick={() => setZoom((current) => Math.min(ZOOM.max, current + ZOOM.step))}
              aria-label="Acercar mapa"
            >
              <GovZoomInIcon size={17} />
            </button>
            <button
              type="button"
              className="zoom-percent-btn"
              onClick={() => {
                setZoom(1)
                setGestureScale(1)
                setResetSignal((n) => n + 1)
              }}
              title="Restablecer vista al 100%"
              aria-label="Restablecer zoom del mapa al 100%"
              style={{ background: "transparent", border: "none", fontFamily: "inherit", cursor: "pointer" }}
            >
              {Math.round(zoom * gestureScale * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((current) => Math.max(ZOOM.min, current - ZOOM.step))}
              aria-label="Alejar mapa"
            >
              <GovZoomOutIcon size={17} />
            </button>
          </div>
        </div>
        <div className="map-canvas">
          <div className="map-coordinates">
            <span>4° 36′ N</span>
            <span>72° 54′ O</span>
          </div>
          <div className="map-source-stamp">
            <GovLayersIcon size={14} /> Límites municipales · DANE
          </div>
          <ColombiaMap
            layer={layer}
            zoom={zoom}
            selectedCode={selectedCode}
            indicators={territoryIndicators}
            onSelect={handleSelect}
            onGestureScaleChange={setGestureScale}
            resetSignal={resetSignal}
          />
          {selected && selectedIndicator && (
            <div className={`map-tooltip ${mapInteracted ? "" : "map-tooltip-initial"}`} aria-live="polite">
              <div className="tooltip-top">
                <span
                  className="tooltip-dot"
                  style={{
                    background: BREACH_COLORS[selectedIndicator.breachLevel],
                    boxShadow: `0 0 0 3px ${BREACH_COLORS[selectedIndicator.breachLevel]}22`,
                  }}
                />
                <div>
                  <strong>{selected.name}</strong>
                  <small>
                    {selected.department} · {selected.code}
                  </small>
                </div>
                <button type="button" onClick={() => setSelectedCode("")} aria-label="Cerrar datos del municipio">
                  <GovCloseIcon size={15} />
                </button>
              </div>
              <div className="tooltip-metrics">
                <div>
                  <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    Víctimas caracterizadas
                    <GovInfoTooltip
                      term="Víctimas caracterizadas"
                      description="Total de personas incluidas en el Registro Único de Víctimas (RUV) con caracterización socioeconómica vigente en este municipio."
                    />
                  </span>
                  <strong>{selectedIndicator.characterizedVictims.toLocaleString("es-CO")}</strong>
                </div>
                <div>
                  <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    Oferta asignada
                    <GovInfoTooltip
                      term="Oferta asignada"
                      description="Recursos económicos y cupos de programas institucionales (ayuda humanitaria, educación, vivienda o reparación) asignados por el Estado a este territorio."
                    />
                  </span>
                  <strong>${selectedIndicator.assignedOffer.toFixed(1).replace(".", ",")} mil M</strong>
                </div>
                <div>
                  <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    Brecha no cubierta
                    <GovInfoTooltip
                      term="Brecha no cubierta"
                      description="Porcentaje de necesidades identificadas en la población víctima caracterizada que aún no cuentan con atención o programa institucional asignado."
                    />
                  </span>
                  <strong style={{ color: BREACH_COLORS[selectedIndicator.breachLevel] }}>{selectedIndicator.uncoveredGap}%</strong>
                </div>
              </div>
              <button type="button" className="tooltip-link">
                Ver ficha agregada <GovArrowRightIcon size={14} />
              </button>
            </div>
          )}
          <div className="map-attribution">Fuente: RNI · DANE · Corte 2025</div>
          <div className="map-legend">
            <div className="legend-head">
              <strong style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
                Nivel de brecha
                <GovInfoTooltip
                  term="Nivel de brecha territorial"
                  description="Clasifica la urgencia de atención según el porcentaje sin cobertura: Baja (< 20%), Media (20% a 35%) y Alta (> 35%)."
                />
              </strong>
              <span>% no cubierta</span>
            </div>
            <div>
              <i className="severity-dot severity-critical" />
              <span>Alta</span>
              <small>&gt; 35%</small>
            </div>
            <div>
              <i className="severity-dot severity-medium" />
              <span>Media</span>
              <small>20–35%</small>
            </div>
            <div>
              <i className="severity-dot severity-low" />
              <span>Baja / óptima</span>
              <small>&lt; 20%</small>
            </div>
          </div>
        </div>
      </section>
      <div className="metrics-grid">
        {kpis.map((kpi) => (
          <MetricCard key={kpi.id} indicator={kpi} icon={iconForKpi(kpi.id)} />
        ))}
      </div>
      <div className="analytics-grid">
        <ComparativeChart data={needVsOffer} />
        <TrendPanel trend={gapTrend} />
      </div>
      <PrivacyFootnote
        message="Los indicadores presentados son agregados estadísticos. No se visualizan datos individuales ni identificadores personales."
        action="Metodología"
      />
    </>
  )
}
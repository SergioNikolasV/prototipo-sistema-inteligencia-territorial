"use client"

import { useCallback, useState } from "react"
import Link from "next/link"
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
import { formatDay, formatMoney, formatNumber, formatPercent } from "@/shared/lib/format"
import { DEFAULT_MUNICIPALITY_CODE, departmentOf } from "../../application/client-rules"
import type { MapDashboardDto, TerritoryLayerDto } from "../../application/dto/territory.dto"
import { breachColor } from "../view-models/breach-palette.view-model"
import { filterSummary } from "../view-models/filter-summary.view-model"
import { KPI_ICONS } from "../view-models/kpi-icons.view-model"
import { buildKpis } from "../view-models/kpis.view-model"
import { exportDepartments } from "../view-models/map-export.view-model"
import ColombiaMap from "./colombia-map"
import { ComparativeChart } from "./comparative-chart"
import { useTerritoryWorkspace } from "./territory-workspace"
import { TrendPanel } from "./trend-panel"

const ZOOM = { min: 0.76, max: 1.5, step: 0.12 }

export type MapViewProps = MapDashboardDto & {
  /** La URL trae filtros: se pidió aplicarlos. */
  isApplied: boolean
  isDemo: boolean
}

export function MapView({ filters, focusCode, isApplied, isDemo, dashboard }: MapViewProps) {
  const { places, catalogs, searchCode, revision } = useTerritoryWorkspace()
  const { year, cutoff } = dashboard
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
  const isDepartmentLayer = layer === "department"
  const indicators = isDepartmentLayer ? dashboard.departments : dashboard.municipalities
  const selectedIndicator = selected
    ? indicators[isDepartmentLayer ? departmentOf(selected.code) : selected.code]
    : undefined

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
              <span className="status-pulse" /> Corte de información · {formatDay(cutoff)}
            </span>
            <button className="outline-button export-button" type="button" onClick={() => exportDepartments(Object.values(dashboard.departments), year)}>
              <GovDownloadIcon size={16} /> Exportar
            </button>
          </>
        }
      />
      {isApplied && !noteDismissed && (
        <div className="filter-applied-note" role="status" aria-live="polite">
          <GovCheckCircleIcon size={16} /> Filtros aplicados ({filterSummary(filters, catalogs)})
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
          <span /> {isDemo ? "Datos sintéticos de demostración" : "Datos agregados"}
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
            indicators={indicators}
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
                    background: breachColor(selectedIndicator.level),
                    boxShadow: `0 0 0 3px ${breachColor(selectedIndicator.level)}22`,
                  }}
                />
                <div>
                  <strong>{isDepartmentLayer ? selected.department : selected.name}</strong>
                  <small>
                    {isDepartmentLayer ? `Departamento · ${departmentOf(selected.code)}` : `${selected.department} · ${selected.code}`}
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
                      description="Total agregado de personas caracterizadas en este territorio, según la información cargada."
                    />
                  </span>
                  <strong>{formatNumber(selectedIndicator.persons ?? 0)}</strong>
                </div>
                <div>
                  <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    Oferta asignada
                    <GovInfoTooltip
                      term="Oferta asignada"
                      description="Recursos económicos y cupos de programas institucionales (ayuda humanitaria, educación, vivienda o reparación) asignados por el Estado a este territorio."
                    />
                  </span>
                  <strong>{formatMoney(selectedIndicator.assigned)}</strong>
                </div>
                <div>
                  <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    Brecha no cubierta
                    <GovInfoTooltip
                      term="Brecha no cubierta"
                      description="Porcentaje de necesidades identificadas en la población víctima caracterizada que aún no cuentan con atención o programa institucional asignado."
                    />
                  </span>
                  <strong style={{ color: breachColor(selectedIndicator.level) }}>{formatPercent(selectedIndicator.gap)}</strong>
                </div>
              </div>
              {!isDepartmentLayer && (
                <Link className="tooltip-link" href={`/mapa/municipio/${selected.code}?anio=${filters.year}`}>
                  Ver ficha agregada <GovArrowRightIcon size={14} />
                </Link>
              )}
            </div>
          )}
          <div className="map-attribution">{isDemo ? "Datos sintéticos" : "Fuente: RNI"} · DANE · {year}</div>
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
            <div>
              <i className="severity-dot" style={{ background: breachColor(null) }} />
              <span>Sin dato</span>
            </div>
          </div>
        </div>
      </section>
      <div className="metrics-grid">
        {buildKpis(dashboard).map((kpi) => (
          <MetricCard key={kpi.id} indicator={kpi} icon={KPI_ICONS[kpi.id]} />
        ))}
      </div>
      <div className="analytics-grid">
        <ComparativeChart data={dashboard.byProgram} year={year} />
        <TrendPanel trend={dashboard.trend} year={year} />
      </div>
      <PrivacyFootnote
        message="Los indicadores presentados son agregados estadísticos. No se visualizan datos individuales ni identificadores personales."
        action="Metodología"
      />
    </>
  )
}
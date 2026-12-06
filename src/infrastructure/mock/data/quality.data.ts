import type { DataSource, QualityOverview } from "@/domain/quality/data-source"
import type { KpiIndicator } from "@/domain/indicators/indicators"
import { computeQualityIndex, type QualityScores } from "@/domain/quality/quality-index"

export const DATA_SOURCES: DataSource[] = [
  { name: "Caracterización de población", detail: "Unidad para las Víctimas · Mensual", refreshed: "04 oct 2025", validity: 96, records: "1,24 M", kind: "population" },
  { name: "Oferta de programas", detail: "Entidades territoriales · Trimestral", refreshed: "02 oct 2025", validity: 87, records: "84.210", kind: "programs" },
  { name: "División político-administrativa", detail: "DANE · DIVIPOLA 2025", refreshed: "28 sep 2025", validity: 98, records: "1.122", kind: "divipola" },
]

/** Puntajes sintéticos por dimensión: única fuente de las tarjetas, el reporte y el índice global. */
export const QUALITY_SCORES: QualityScores = { completeness: 92, consistency: 98, validity: 88 }

export const QUALITY_OVERVIEW: QualityOverview = { globalIndex: computeQualityIndex(QUALITY_SCORES), minimumThreshold: 70 }

export const QUALITY_DIMENSIONS: KpiIndicator[] = [
  { id: "completeness", label: "Completitud", value: `${QUALITY_SCORES.completeness}%`, note: "Campos requeridos no nulos", tone: "blue", trend: "1,8 pp" },
  { id: "divipola-consistency", label: "Consistencia DIVIPOLA", value: `${QUALITY_SCORES.consistency}%`, note: "Códigos válidos · catálogo DANE", tone: "green", trend: "0,6 pp" },
  { id: "syntactic-validity", label: "Validez sintáctica", value: `${QUALITY_SCORES.validity}%`, note: "Formatos estandarizados", tone: "amber", trend: "2,1 pp" },
]

export const AUDIT_REPORT_DIMENSIONS = [
  { dimension: "Completitud", result: `${QUALITY_SCORES.completeness}%` },
  { dimension: "Consistencia DIVIPOLA", result: `${QUALITY_SCORES.consistency}%` },
  { dimension: "Validez sintáctica", result: `${QUALITY_SCORES.validity}%` },
]

export const AUDIT_REPORT_DATE = "04 oct 2025"

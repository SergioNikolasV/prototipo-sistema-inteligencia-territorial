import "server-only"
import type { DataSource } from "../../domain/data-source"
import type { QualityScores } from "../../domain/quality-index"

/** Datos sintéticos de demostración. */
export const DEMO_SCORES: QualityScores = { completeness: 92, consistency: 98, validity: 88 }

export const DEMO_SOURCES: DataSource[] = [
  { name: "Caracterización de población", detail: "Unidad para las Víctimas · Mensual", refreshed: "2025-10-04T15:42:00Z", records: 24680, scores: { completeness: 94, consistency: 99, validity: 96 }, kind: "population" },
  { name: "Oferta de programas", detail: "Entidades territoriales · Trimestral", refreshed: "2025-10-02T21:18:00Z", records: 8412, scores: { completeness: 88, consistency: 96, validity: 87 }, kind: "programs" },
]

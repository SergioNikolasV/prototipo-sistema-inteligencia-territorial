import "server-only"
import type { DataSource } from "../../domain/data-source"
import type { QualitySnapshot } from "../../application/ports/quality.repository"

/** Datos sintéticos de demostración. */
export const DATA_SOURCES: DataSource[] = [
  { name: "Caracterización de población", detail: "Unidad para las Víctimas · Mensual", refreshed: "04 oct 2025", validity: 96, records: "1,24 M", kind: "population" },
  { name: "Oferta de programas", detail: "Entidades territoriales · Trimestral", refreshed: "02 oct 2025", validity: 87, records: "84.210", kind: "programs" },
  { name: "División político-administrativa", detail: "DANE · DIVIPOLA 2025", refreshed: "28 sep 2025", validity: 98, records: "1.122", kind: "divipola" },
]

export const QUALITY_SNAPSHOT: QualitySnapshot = {
  scores: { completeness: 92, consistency: 98, validity: 88 },
  trends: { completeness: "1,8 pp", consistency: "0,6 pp", validity: "2,1 pp" },
  globalTrend: "+2,4 pp",
  measuredAt: "04 oct 2025",
  minimumThreshold: 70,
}

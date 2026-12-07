import { describe, expect, it } from "vitest"
import { DEFAULT_FILTERS } from "../../application/client-rules"
import { filterSummary } from "./filter-summary.view-model"

const places = [{ code: "05001", name: "MEDELLÍN", department: "ANTIOQUIA" }]

describe("filterSummary", () => {
  it("sin criterios muestra solo el año", () => {
    expect(filterSummary(DEFAULT_FILTERS, places)).toBe("Año 2025")
  })

  it("nombra departamento y municipio según los filtros aplicados", () => {
    const filters = { ...DEFAULT_FILTERS, department: "05", municipality: "05001", event: "Homicidio" }
    expect(filterSummary(filters, places)).toBe("Depto. ANTIOQUIA · Mpio. MEDELLÍN · Año 2025 · Hecho: Homicidio")
  })
})

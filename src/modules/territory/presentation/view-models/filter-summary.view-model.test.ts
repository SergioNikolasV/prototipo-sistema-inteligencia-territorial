import { describe, expect, it } from "vitest"
import { DEFAULT_FILTERS } from "../../application/client-rules"
import { filterSummary } from "./filter-summary.view-model"

const catalogs = {
  department: [{ value: "05", label: "Antioquia" }],
  municipality: [{ value: "05001", label: "Medellín" }],
  year: [{ value: "2025", label: "2025" }],
  event: [{ value: "HOMICIDIO", label: "Homicidio" }],
  program: [],
}

describe("filterSummary", () => {
  it("sin criterios muestra solo el año", () => {
    expect(filterSummary(DEFAULT_FILTERS, catalogs)).toBe("Año 2025")
  })

  it("nombra cada criterio aplicado con su etiqueta", () => {
    const filters = { ...DEFAULT_FILTERS, department: "05", municipality: "05001", event: "HOMICIDIO" }
    expect(filterSummary(filters, catalogs)).toBe("Depto. Antioquia · Mpio. Medellín · Año 2025 · Hecho: Homicidio")
  })
})

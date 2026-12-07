import { describe, expect, it } from "vitest"
import { DEFAULT_FILTERS } from "../../application/client-rules"
import { parseFilterParams, toFilterQuery } from "./filter-params.view-model"

describe("filtros en la URL", () => {
  it("va y vuelve sin perder información", () => {
    const filters = { ...DEFAULT_FILTERS, department: "05", event: "Desplazamiento forzado" }
    const parsed = parseFilterParams(Object.fromEntries(new URLSearchParams(toFilterQuery(filters))))
    expect(parsed).toEqual({ department: "05", year: "2025", event: "Desplazamiento forzado" })
  })

  it("omite los valores por defecto, salvo el año", () => {
    expect(toFilterQuery(DEFAULT_FILTERS)).toBe("anio=2025")
  })

  it("ignora parámetros ajenos, vacíos o demasiado largos y toma el primero si se repite", () => {
    expect(parseFilterParams({ otro: "x", municipio: "", hecho: "a".repeat(81), departamento: ["05", "11"] })).toEqual({ department: "05" })
  })
})

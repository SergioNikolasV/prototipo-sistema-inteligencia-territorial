import { describe, expect, it } from "vitest"
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  focusMunicipalityCode,
  isFilterActive,
  resolveFilters,
  type FilterCatalogs,
} from "./territorial-filters"

describe("filtros activos", () => {
  it("la vista por defecto no tiene filtros activos (el año por defecto no cuenta)", () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0)
  })

  it("cambiar el año a uno distinto del defecto cuenta como filtro", () => {
    expect(isFilterActive("year", { ...DEFAULT_FILTERS, year: "2024" })).toBe(true)
  })

  it("cuenta únicamente los filtros que se apartan del valor por defecto", () => {
    const filters = { ...DEFAULT_FILTERS, department: "11", event: "Homicidio" }
    expect(countActiveFilters(filters)).toBe(2)
    expect(isFilterActive("municipality", filters)).toBe(false)
  })
})

const catalogs: FilterCatalogs = {
  department: [{ value: "all", label: "" }, { value: "05", label: "" }],
  municipality: [{ value: "all", label: "" }, { value: "76001", label: "" }],
  year: [{ value: "2025", label: "" }, { value: "2024", label: "" }],
  event: [{ value: "all", label: "" }],
  program: [{ value: "all", label: "" }],
}

describe("resolveFilters", () => {
  it("conserva los valores del catálogo", () => {
    expect(resolveFilters({ department: "05", year: "2024" }, catalogs)).toEqual({ ...DEFAULT_FILTERS, department: "05", year: "2024" })
  })

  it("descarta los valores que no están en el catálogo", () => {
    expect(resolveFilters({ department: "99", year: "1900", event: "<script>" }, catalogs)).toEqual(DEFAULT_FILTERS)
  })
})

describe("focusMunicipalityCode", () => {
  const places = [{ code: "11001", name: "A", department: "X" }, { code: "05001", name: "B", department: "Y" }]

  it("no enfoca nada sin filtros territoriales", () => {
    expect(focusMunicipalityCode(DEFAULT_FILTERS, places)).toBeNull()
  })

  it("el municipio manda sobre el departamento", () => {
    expect(focusMunicipalityCode({ ...DEFAULT_FILTERS, department: "05", municipality: "76001" }, places)).toBe("76001")
  })

  it("con solo departamento enfoca su primer municipio", () => {
    expect(focusMunicipalityCode({ ...DEFAULT_FILTERS, department: "05" }, places)).toBe("05001")
    expect(focusMunicipalityCode({ ...DEFAULT_FILTERS, department: "68" }, places)).toBeNull()
  })
})

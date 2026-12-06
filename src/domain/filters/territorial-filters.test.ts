import { describe, expect, it } from "vitest"
import { DEFAULT_FILTERS, countActiveFilters, isFilterActive } from "./territorial-filters"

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

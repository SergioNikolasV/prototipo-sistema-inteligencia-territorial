import { describe, expect, it } from "vitest"
import { DEFAULT_FILTERS } from "../domain/territorial-filters"
import { toIndicator, toQuery } from "./indicator.repository.http"

describe("adaptador de indicadores", () => {
  it("no envía los filtros sin elegir", () => {
    expect(toQuery({ ...DEFAULT_FILTERS, program: "VIVIENDA" })).toBe("year=2025&program=VIVIENDA")
  })

  it("traduce «sin dato» a nivel nulo", () => {
    const item = { code: "05001", name: "x", persons: 1, need: 1, slots: 0, uncovered: 0, gap: null, assigned: 0, executed: 0 }
    expect(toIndicator({ ...item, level: "SIN_DATO" }).level).toBeNull()
    expect(toIndicator({ ...item, gap: 50, level: "ALTA" }).level).toBe("high")
  })
})

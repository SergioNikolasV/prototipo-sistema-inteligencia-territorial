import { describe, expect, it } from "vitest"
import { computeQualityIndex } from "@/domain/quality/quality-index"
import { AUDIT_REPORT_DIMENSIONS, QUALITY_DIMENSIONS, QUALITY_OVERVIEW, QUALITY_SCORES } from "./quality.data"

describe("datos de calidad", () => {
  it("el índice global se calcula con la fórmula publicada", () => {
    expect(QUALITY_OVERVIEW.globalIndex).toBe(computeQualityIndex(QUALITY_SCORES))
    expect(QUALITY_OVERVIEW.globalIndex).toBe(93.1)
  })

  it("las tarjetas y el reporte de auditoría salen de los mismos puntajes", () => {
    const cards = QUALITY_DIMENSIONS.map((dimension) => dimension.value)
    const report = AUDIT_REPORT_DIMENSIONS.map((dimension) => dimension.result)
    expect(cards).toEqual(["92%", "98%", "88%"])
    expect(report).toEqual(cards)
  })
})

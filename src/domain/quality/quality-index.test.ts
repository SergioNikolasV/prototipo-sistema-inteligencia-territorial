import { describe, expect, it } from "vitest"
import { QUALITY_WEIGHTS, computeQualityIndex } from "./quality-index"

describe("computeQualityIndex", () => {
  it("las ponderaciones suman 100 %", () => {
    const total = Object.values(QUALITY_WEIGHTS).reduce((sum, weight) => sum + weight, 0)
    expect(total).toBeCloseTo(1, 10)
  })

  it("aplica 40/35/25 sobre completitud, consistencia y validez", () => {
    expect(computeQualityIndex({ completeness: 92, consistency: 98, validity: 88 })).toBe(93.1)
  })

  it("devuelve los extremos", () => {
    expect(computeQualityIndex({ completeness: 100, consistency: 100, validity: 100 })).toBe(100)
    expect(computeQualityIndex({ completeness: 0, consistency: 0, validity: 0 })).toBe(0)
  })

  it("pesa cada dimensión por separado", () => {
    expect(computeQualityIndex({ completeness: 100, consistency: 0, validity: 0 })).toBe(40)
    expect(computeQualityIndex({ completeness: 0, consistency: 100, validity: 0 })).toBe(35)
    expect(computeQualityIndex({ completeness: 0, consistency: 0, validity: 100 })).toBe(25)
  })

  it("rechaza puntajes fuera de 0–100", () => {
    expect(() => computeQualityIndex({ completeness: 101, consistency: 90, validity: 90 })).toThrow(RangeError)
    expect(() => computeQualityIndex({ completeness: 90, consistency: -1, validity: 90 })).toThrow(RangeError)
    expect(() => computeQualityIndex({ completeness: 90, consistency: 90, validity: Number.NaN })).toThrow(RangeError)
  })
})

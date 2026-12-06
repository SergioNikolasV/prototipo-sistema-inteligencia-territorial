import { describe, expect, it } from "vitest"
import { BREACH_THRESHOLDS, classifyBreach } from "./breach-level"

describe("classifyBreach", () => {
  it.each([
    [0, "low"],
    [19.99, "low"],
    [20, "medium"],
    [27.5, "medium"],
    [35, "medium"],
    [35.01, "high"],
    [100, "high"],
  ] as const)("clasifica %s %% como %s", (gap, expected) => {
    expect(classifyBreach(gap)).toBe(expected)
  })

  it("usa los umbrales de la leyenda (20 % y 35 %)", () => {
    expect(BREACH_THRESHOLDS).toEqual({ medium: 20, high: 35 })
  })

  it.each([-1, 100.5, Number.NaN, Number.POSITIVE_INFINITY])("rechaza %s", (gap) => {
    expect(() => classifyBreach(gap)).toThrow(RangeError)
  })
})

import { describe, expect, it } from "vitest"
import { classifyBreach } from "@/domain/indicators/breach-level"
import { MockIndicatorRepository, syntheticIndicator } from "./indicator.mock-repository"

const sampleCodes = Array.from({ length: 600 }, (_, index) => String(5000 + index * 37).padStart(5, "0"))

describe("indicadores sintéticos", () => {
  it("el nivel de brecha siempre coincide con el porcentaje (leyenda)", () => {
    for (const code of sampleCodes) {
      const { breachLevel, uncoveredGap } = syntheticIndicator(code)
      expect(breachLevel, `código ${code} con ${uncoveredGap} %`).toBe(classifyBreach(uncoveredGap))
    }
  })

  it("Cali (76001) ya no aparece como «baja» con un porcentaje alto", () => {
    const cali = syntheticIndicator("76001")
    expect(cali.uncoveredGap).toBeGreaterThanOrEqual(20)
    expect(cali.breachLevel).not.toBe("low")
  })

  it("el mapa muestra los tres niveles", () => {
    const levels = new Set(sampleCodes.map((code) => syntheticIndicator(code).breachLevel))
    expect(levels).toEqual(new Set(["low", "medium", "high"]))
  })

  it("es determinista", () => {
    expect(syntheticIndicator("11001")).toEqual(syntheticIndicator("11001"))
  })

  it("indexa un indicador por cada código territorial", async () => {
    const repository = new MockIndicatorRepository(() => ["11001", "05001"])
    expect(Object.keys(await repository.getTerritoryIndicators())).toEqual(["11001", "05001"])
  })
})

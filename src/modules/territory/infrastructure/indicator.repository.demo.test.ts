import { describe, expect, it } from "vitest"
import { classifyBreach } from "../domain/breach-level"
import { aggregate } from "../domain/indicators"
import { DEFAULT_FILTERS } from "../domain/territorial-filters"
import { DemoIndicatorRepository, demoIndicator } from "./indicator.repository.demo"

const all = { year: "2025", event: "all", program: "all" }
const sampleCodes = Array.from({ length: 600 }, (_, index) => String(5000 + index * 37).padStart(5, "0"))

const repository = new DemoIndicatorRepository({
  listMunicipalities: async () => [
    { code: "05001", name: "Medellín", department: "Antioquia" },
    { code: "05045", name: "Apartadó", department: "Antioquia" },
    { code: "27001", name: "Quibdó", department: "Chocó" },
  ],
})

describe("indicadores de demostración", () => {
  it("el nivel de brecha siempre coincide con el porcentaje (leyenda)", () => {
    for (const code of sampleCodes) {
      const { level, gap } = demoIndicator(code, code, all)
      expect(level, `código ${code} con ${gap} %`).toBe(classifyBreach(gap!))
    }
  })

  it("es determinista y responde a los filtros", () => {
    expect(demoIndicator("11001", "", all)).toEqual(demoIndicator("11001", "", all))
    expect(demoIndicator("11001", "", { ...all, year: "2023" }).gap).toBeGreaterThan(demoIndicator("11001", "", all).gap!)
  })

  it("el departamento suma sus municipios y el resumen respeta el filtro", async () => {
    const dashboard = await repository.getDashboard({ ...DEFAULT_FILTERS, department: "05" })
    const need = dashboard.municipalities["05001"].need + dashboard.municipalities["05045"].need
    expect(dashboard.departments["05"].need).toBe(need)
    expect(dashboard.summary.need).toBe(need)
  })

  it("la ficha solo existe para municipios conocidos", async () => {
    expect(await repository.getMunicipalityProfile("99999", "2025")).toBeNull()
    expect((await repository.getMunicipalityProfile("27001", "2025"))?.byProgram).toHaveLength(4)
  })
})

describe("aggregate", () => {
  it("sin necesidad comparable queda «sin dato», nunca 0 %", () => {
    expect(aggregate("", "", [])).toMatchObject({ gap: null, level: null, persons: null })
  })
})

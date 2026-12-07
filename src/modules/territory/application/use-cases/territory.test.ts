import { describe, expect, it } from "vitest"
import type { ActorDto } from "@/modules/identity"
import type { CatalogRepository } from "../ports/catalog.repository"
import type { IndicatorRepository } from "../ports/indicator.repository"
import type { TerritoryRepository } from "../ports/territory.repository"
import { getMapDashboard } from "./queries/get-map-dashboard.use-case"
import { getWorkspaceCatalog } from "./queries/get-workspace-catalog.use-case"

const actor: ActorDto = { role: "Analista Territorial", displayName: "Persona de prueba" }

const territory: TerritoryRepository = {
  listMunicipalities: async () => [{ code: "05001", name: "MEDELLÍN", department: "ANTIOQUIA" }],
}

const indicators: IndicatorRepository = {
  getTerritoryIndicators: async () => ({}),
  getNationalKpis: async () => [],
  getNeedVsOffer: async () => [],
  getGapTrend: async () => ({ average: "", change: "", monthlySeries: [], axisLabels: [] }),
  getDepartmentGapSummary: async () => [],
}

const catalog: CatalogRepository = {
  getFilterCatalogs: async () => ({
    department: [{ value: "all", label: "" }, { value: "05", label: "" }],
    municipality: [{ value: "all", label: "" }],
    year: [{ value: "2025", label: "" }],
    event: [{ value: "all", label: "" }],
    program: [{ value: "all", label: "" }],
  }),
}

describe("consultas de territorio", () => {
  it("exigen actor", async () => {
    expect(await getWorkspaceCatalog(territory, catalog)(null)).toEqual({ ok: false, error: "unauthenticated" })
    expect(await getMapDashboard(territory, indicators, catalog)(null, {})).toEqual({ ok: false, error: "unauthenticated" })
  })

  it("el tablero valida los filtros y calcula el municipio a enfocar", async () => {
    const result = await getMapDashboard(territory, indicators, catalog)(actor, { department: "05", year: "1900" })
    expect(result).toMatchObject({ ok: true, value: { filters: { department: "05", year: "2025" }, focusCode: "05001" } })
  })
})

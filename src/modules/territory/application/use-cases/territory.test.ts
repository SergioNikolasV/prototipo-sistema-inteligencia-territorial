import { describe, expect, it } from "vitest"
import type { ActorDto } from "@/modules/identity"
import { aggregate } from "../../domain/indicators"
import type { CatalogRepository } from "../ports/catalog.repository"
import type { IndicatorRepository } from "../ports/indicator.repository"
import type { TerritoryRepository } from "../ports/territory.repository"
import { getMapDashboard } from "./queries/get-map-dashboard.use-case"
import { getMunicipalityProfile } from "./queries/get-municipality-profile.use-case"
import { getWorkspaceCatalog } from "./queries/get-workspace-catalog.use-case"

const actor: ActorDto = { role: "Analista Territorial", displayName: "Persona de prueba" }

const territory: TerritoryRepository = {
  listMunicipalities: async () => [{ code: "05001", name: "Medellín", department: "Antioquia" }],
}

const empty = aggregate("", "", [])
const indicators: IndicatorRepository = {
  getDashboard: async () => ({
    year: "2025", cutoff: null, municipalities: {}, departments: {}, summary: empty, byProgram: [], trend: [],
  }),
  getMunicipalityProfile: async (code, year) =>
    code === "05001"
      ? {
          code, year, name: "Medellín", department: "Antioquia", cutoff: null, summary: empty,
          byProgram: [], byEvent: [], trend: [], departmentSummary: empty, nation: empty,
        }
      : null,
}

const catalog: CatalogRepository = {
  getCatalogs: async () => ({
    year: [{ value: "2025", label: "2025" }, { value: "2024", label: "2024" }],
    event: [{ value: "all", label: "" }],
    program: [{ value: "all", label: "" }],
  }),
}

describe("consultas de territorio", () => {
  it("exigen actor", async () => {
    expect(await getWorkspaceCatalog(territory, catalog)(null)).toEqual({ ok: false, error: "unauthenticated" })
    expect(await getMapDashboard(territory, indicators, catalog)(null, {})).toEqual({ ok: false, error: "unauthenticated" })
    expect(await getMunicipalityProfile(indicators, catalog)(null, "05001")).toEqual({ ok: false, error: "unauthenticated" })
  })

  it("los catálogos de departamento y municipio salen de la geografía", async () => {
    const result = await getWorkspaceCatalog(territory, catalog)(actor)
    expect(result.ok && result.value.catalogs.department.map((item) => item.value)).toEqual(["all", "05"])
    expect(result.ok && result.value.catalogs.municipality.map((item) => item.value)).toEqual(["all", "05001"])
  })

  it("el tablero valida los filtros y calcula el municipio a enfocar", async () => {
    const result = await getMapDashboard(territory, indicators, catalog)(actor, { department: "05", year: "1900" })
    expect(result).toMatchObject({ ok: true, value: { filters: { department: "05", year: "2025" }, focusCode: "05001" } })
  })

  it("la ficha valida el código y el año", async () => {
    const profile = getMunicipalityProfile(indicators, catalog)
    expect(await profile(actor, "05001", "2024")).toMatchObject({ ok: true, value: { year: "2024" } })
    expect(await profile(actor, "05001", "1900")).toMatchObject({ ok: true, value: { year: "2025" } })
    expect(await profile(actor, "../x")).toEqual({ ok: false, error: "not-found" })
    expect(await profile(actor, "99999")).toEqual({ ok: false, error: "not-found" })
  })
})

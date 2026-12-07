import { describe, expect, it } from "vitest"
import type { ActorDto } from "@/modules/identity"
import type { QualityRepository } from "../ports/quality.repository"
import { getAuditReport, GLOBAL_REPORT } from "./queries/get-audit-report.use-case"
import { getQualityDashboard } from "./queries/get-quality-dashboard.use-case"

const actor: ActorDto = { role: "Directivo", displayName: "Persona de prueba" }
const scores = { completeness: 92, consistency: 98, validity: 88 }

const repository = (minimumThreshold = 70, index: number | null = 93.1): QualityRepository => ({
  getOverview: async () => ({
    index,
    change: 1,
    minimumThreshold,
    scores,
    sources: [
      { name: "Fuente A", detail: "", refreshed: "2025-01-01T00:00:00Z", records: 1, scores: { ...scores, validity: 50 }, kind: "programs" },
    ],
  }),
})

describe("getQualityDashboard", () => {
  it("exige actor", async () => {
    expect(await getQualityDashboard(repository())(null)).toEqual({ ok: false, error: "unauthenticated" })
  })

  it("compara el índice con el umbral", async () => {
    expect(await getQualityDashboard(repository())(actor)).toMatchObject({ ok: true, value: { globalIndex: 93.1, isHealthy: true } })
    expect(await getQualityDashboard(repository(95))(actor)).toMatchObject({ ok: true, value: { isHealthy: false } })
    expect(await getQualityDashboard(repository(70, null))(actor)).toMatchObject({ ok: true, value: { isHealthy: null } })
  })
})

describe("getAuditReport", () => {
  it("exige actor", async () => {
    expect(await getAuditReport(repository())(null, {})).toEqual({ ok: false, error: "unauthenticated" })
  })

  it("rechaza fuentes que no existen", async () => {
    expect(await getAuditReport(repository())(actor, { source: "../otra" })).toEqual({ ok: false, error: "unknown-source" })
  })

  it("el reporte de una fuente usa sus propios puntajes", async () => {
    const result = await getAuditReport(repository())(actor, { source: "Fuente A" })
    expect(result).toMatchObject({ ok: true, value: { source: "Fuente A" } })
    expect(result.ok && result.value.dimensions[2]).toEqual({ id: "validity", score: 50 })
    expect(await getAuditReport(repository())(actor, {})).toMatchObject({ ok: true, value: { source: GLOBAL_REPORT } })
  })
})

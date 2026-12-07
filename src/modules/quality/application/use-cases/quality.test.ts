import { describe, expect, it } from "vitest"
import type { ActorDto } from "@/modules/identity"
import type { QualityRepository } from "../ports/quality.repository"
import { getAuditReport, GLOBAL_REPORT } from "./queries/get-audit-report.use-case"
import { getQualityDashboard } from "./queries/get-quality-dashboard.use-case"

const actor: ActorDto = { role: "Directivo", displayName: "Persona de prueba" }

const repository = (minimumThreshold = 70): QualityRepository => ({
  listSources: async () => [{ name: "Fuente A", detail: "", refreshed: "", validity: 90, records: "1", kind: "programs" }],
  getSnapshot: async () => ({
    scores: { completeness: 92, consistency: 98, validity: 88 },
    trends: { completeness: "1 pp", consistency: "2 pp", validity: "3 pp" },
    globalTrend: "+1 pp",
    measuredAt: "01 ene 2025",
    minimumThreshold,
  }),
})

describe("getQualityDashboard", () => {
  it("exige actor", async () => {
    expect(await getQualityDashboard(repository())(null)).toEqual({ ok: false, error: "unauthenticated" })
  })

  it("calcula el índice con la fórmula y lo compara con el umbral", async () => {
    expect(await getQualityDashboard(repository())(actor)).toMatchObject({ ok: true, value: { globalIndex: 93.1, isHealthy: true } })
    expect(await getQualityDashboard(repository(95))(actor)).toMatchObject({ ok: true, value: { isHealthy: false } })
  })
})

describe("getAuditReport", () => {
  it("exige actor", async () => {
    expect(await getAuditReport(repository())(null, {})).toEqual({ ok: false, error: "unauthenticated" })
  })

  it("rechaza fuentes que no existen", async () => {
    expect(await getAuditReport(repository())(actor, { source: "../otra" })).toEqual({ ok: false, error: "unknown-source" })
  })

  it("genera el reporte de una fuente y el global", async () => {
    expect(await getAuditReport(repository())(actor, { source: "Fuente A" })).toMatchObject({ ok: true, value: { source: "Fuente A" } })
    expect(await getAuditReport(repository())(actor, {})).toMatchObject({ ok: true, value: { source: GLOBAL_REPORT } })
  })
})

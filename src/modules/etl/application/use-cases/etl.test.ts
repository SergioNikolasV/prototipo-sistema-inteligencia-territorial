import { describe, expect, it, vi } from "vitest"
import type { ActorDto } from "@/modules/identity"
import { MAX_ETL_FILE_BYTES, type EtlLoad } from "../../domain/etl-load"
import type { EtlRepository } from "../ports/etl.repository"
import { processFile } from "./commands/process-file.use-case"
import { getEtlWorkspace } from "./queries/get-etl-workspace.use-case"
import { getValidationLog } from "./queries/get-validation-log.use-case"

const admin: ActorDto = { role: "Administrador", displayName: "Persona de prueba" }
const analyst: ActorDto = { role: "Analista Territorial", displayName: "Persona de prueba" }
const director: ActorDto = { role: "Directivo", displayName: "Persona de prueba" }
const load: EtlLoad = { id: "ETL-1", file: "a.csv", date: "2025-01-01T00:00:00Z", accepted: 1, rejected: 0, divipolaPercentage: 100, status: "Exitoso" }
const valid = { fileName: "a.csv", size: 10, datasetType: "offer" }
const content = new Blob(["x"])
const outcome = { load, missingColumns: [], unexpectedColumns: [] }

function fakeRepository() {
  return {
    listLoads: async () => [load],
    findLoad: async (id: string) => (id === load.id ? load : null),
    listDatasetTypes: async () => [{ value: "offer", label: "Oferta" }],
    registerLoad: vi.fn(async () => outcome),
    getValidationLog: async () => [],
  } satisfies EtlRepository
}

describe("processFile", () => {
  it("registra la carga del administrador cuando todo es válido", async () => {
    const repository = fakeRepository()
    expect(await processFile(repository)(admin, valid, content)).toEqual({ ok: true, value: outcome })
    expect(repository.registerLoad).toHaveBeenCalledWith({ fileName: "a.csv", datasetType: "offer", content })
  })

  it.each([
    [null, valid, "unauthenticated"],
    [analyst, valid, "forbidden"],
    [director, valid, "forbidden"],
    [admin, { ...valid, fileName: "a.txt" }, "invalid-extension"],
    [admin, { ...valid, size: 0 }, "empty-file"],
    [admin, { ...valid, size: MAX_ETL_FILE_BYTES + 1 }, "file-too-large"],
    [admin, { ...valid, datasetType: "otro" }, "unknown-dataset"],
  ] as const)("rechaza sin registrar (%#)", async (who, input, error) => {
    const repository = fakeRepository()
    expect(await processFile(repository)(who, input, content)).toEqual({ ok: false, error })
    expect(repository.registerLoad).not.toHaveBeenCalled()
  })
})

describe("consultas de ETL", () => {
  it("exigen actor con permiso", async () => {
    expect(await getEtlWorkspace(fakeRepository())(null)).toEqual({ ok: false, error: "unauthenticated" })
    expect(await getEtlWorkspace(fakeRepository())(director)).toEqual({ ok: false, error: "forbidden" })
    expect(await getValidationLog(fakeRepository())(director, load.id)).toEqual({ ok: false, error: "forbidden" })
  })

  it("el analista consulta pero no carga", async () => {
    expect(await getEtlWorkspace(fakeRepository())(analyst)).toMatchObject({ ok: true, value: { canUpload: false } })
  })

  it("devuelve el log solo de cargas existentes", async () => {
    expect(await getValidationLog(fakeRepository())(analyst, "no-existe")).toEqual({ ok: false, error: "not-found" })
    expect(await getValidationLog(fakeRepository())(analyst, load.id)).toMatchObject({ ok: true })
  })
})

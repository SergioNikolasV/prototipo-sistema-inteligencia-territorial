import { describe, expect, it, vi } from "vitest"
import type { ActorDto } from "@/modules/identity"
import { MAX_ETL_FILE_BYTES, type EtlLoad } from "../../domain/etl-load"
import type { EtlRepository } from "../ports/etl.repository"
import { processFile } from "./commands/process-file.use-case"
import { getEtlWorkspace } from "./queries/get-etl-workspace.use-case"
import { getValidationLog } from "./queries/get-validation-log.use-case"

const actor: ActorDto = { role: "Analista Territorial", displayName: "Persona de prueba" }
const load: EtlLoad = { id: "ETL-1", file: "a.csv", date: "", success: "1", rejected: "0", match: "100%", status: "Exitoso" }
const valid = { fileName: "a.csv", size: 10, datasetType: "offer" }

function fakeRepository() {
  return {
    listLoads: async () => [load],
    findLoad: async (id: string) => (id === load.id ? load : null),
    listDatasetTypes: async () => [{ value: "offer", label: "Oferta" }],
    registerLoad: vi.fn(async () => load),
    getValidationLog: async () => [{ rule: "r", records: "0", passed: true }],
  } satisfies EtlRepository
}

describe("processFile", () => {
  it("registra la carga cuando todo es válido", async () => {
    const repository = fakeRepository()
    expect(await processFile(repository)(actor, valid)).toEqual({ ok: true, value: load })
    expect(repository.registerLoad).toHaveBeenCalledWith({ fileName: "a.csv", datasetType: "offer" })
  })

  it.each([
    [null, valid, "unauthenticated"],
    [actor, { ...valid, fileName: "a.txt" }, "invalid-extension"],
    [actor, { ...valid, size: 0 }, "empty-file"],
    [actor, { ...valid, size: MAX_ETL_FILE_BYTES + 1 }, "file-too-large"],
    [actor, { ...valid, datasetType: "otro" }, "unknown-dataset"],
  ] as const)("rechaza sin registrar (%#)", async (who, input, error) => {
    const repository = fakeRepository()
    expect(await processFile(repository)(who, input)).toEqual({ ok: false, error })
    expect(repository.registerLoad).not.toHaveBeenCalled()
  })
})

describe("consultas de ETL", () => {
  it("exigen actor", async () => {
    expect(await getEtlWorkspace(fakeRepository())(null)).toEqual({ ok: false, error: "unauthenticated" })
    expect(await getValidationLog(fakeRepository())(null, load.id)).toEqual({ ok: false, error: "unauthenticated" })
  })

  it("devuelve el log solo de cargas existentes", async () => {
    expect(await getValidationLog(fakeRepository())(actor, "no-existe")).toEqual({ ok: false, error: "not-found" })
    expect(await getValidationLog(fakeRepository())(actor, load.id)).toMatchObject({ ok: true })
  })
})

import "server-only"
import type { EtlRepository } from "../application/ports/etl.repository"
import type { EtlLoad } from "../domain/etl-load"
import { DATASET_TYPES, SEEDED_ETL_LOADS, SIMULATED_PROCESSING_MS } from "./data/etl.data"

const FIRST_NEW_SEQUENCE = 4
const MAX_LOADS_KEPT = 20

type Store = { loads: EtlLoad[]; nextSequence: number }

/**
 * Modo demostración: no lee el archivo y devuelve cifras fijas. Se pierde al reiniciar el servidor
 * y lo comparten todas las sesiones.
 */
const globalStore = globalThis as typeof globalThis & { __rniDemoLoads?: Store }
const store = (globalStore.__rniDemoLoads ??= { loads: [...SEEDED_ETL_LOADS], nextSequence: FIRST_NEW_SEQUENCE })

export const inMemoryEtlRepository: EtlRepository = {
  listLoads: async () => [...store.loads],
  findLoad: async (id) => store.loads.find((load) => load.id === id) ?? null,
  listDatasetTypes: async () => DATASET_TYPES,

  async registerLoad({ fileName }) {
    await new Promise((resolve) => setTimeout(resolve, SIMULATED_PROCESSING_MS))
    const load: EtlLoad = {
      id: `DEMO-${String(store.nextSequence++).padStart(3, "0")}`,
      file: fileName,
      date: new Date().toISOString(),
      accepted: 10000,
      rejected: 0,
      divipolaPercentage: 100,
      status: "Exitoso",
    }
    store.loads = [load, ...store.loads].slice(0, MAX_LOADS_KEPT)
    return { load, missingColumns: [], unexpectedColumns: [] }
  },

  async getValidationLog(load) {
    if (load.status === "Exitoso") return []
    if (load.status === "Falla") {
      return [{ rule: "COLUMNA_FALTANTE", column: "anio", records: 1, sampleRows: [], severity: "rejection" }]
    }
    return [{ rule: "DIVIPOLA_NO_HOMOLOGADO", column: "codigo_divipola", records: load.rejected, sampleRows: [4, 19, 22], severity: "rejection" }]
  },
}

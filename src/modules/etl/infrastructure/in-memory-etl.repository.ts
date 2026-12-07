import "server-only"
import type { EtlRepository } from "../application/ports/etl-repository"
import type { EtlLoad } from "../domain/etl-load"
import { DATASET_TYPES, SEEDED_ETL_LOADS, SIMULATED_PROCESSING_MS } from "./data/etl.data"

const FIRST_NEW_SEQUENCE = 95
const MAX_LOADS_KEPT = 20

type Store = { loads: EtlLoad[]; nextSequence: number }

/**
 * Almacén provisional en memoria del proceso: se pierde al reiniciar el servidor y lo comparten
 * todas las sesiones. Lo sustituye el adaptador de base de datos (etapa E del plan).
 */
const globalStore = globalThis as typeof globalThis & { __rniEtlStore?: Store }
const store = (globalStore.__rniEtlStore ??= { loads: [...SEEDED_ETL_LOADS], nextSequence: FIRST_NEW_SEQUENCE })

export const inMemoryEtlRepository: EtlRepository = {
  listLoads: async () => [...store.loads],
  findLoad: async (id) => store.loads.find((load) => load.id === id) ?? null,
  listDatasetTypes: async () => DATASET_TYPES,

  async registerLoad({ fileName }) {
    await new Promise((resolve) => setTimeout(resolve, SIMULATED_PROCESSING_MS))
    const load: EtlLoad = {
      id: `ETL-2025-${String(store.nextSequence++).padStart(3, "0")}`,
      file: fileName,
      date: "Hoy · hace un momento",
      success: "10.000",
      rejected: "0",
      match: "99,4%",
      status: "Exitoso",
    }
    store.loads = [load, ...store.loads].slice(0, MAX_LOADS_KEPT)
    return load
  },

  async getValidationLog(load) {
    return [
      { rule: "Código DIVIPOLA no homologado en catálogo vigente", records: load.status === "Ajustado" ? "38" : load.status === "Falla" ? "—" : "12", passed: false },
      { rule: "Formato de fecha fuera del estándar AAAA-MM-DD", records: load.status === "Falla" ? "—" : "4", passed: false },
      { rule: "Campos sensibles excluidos de la salida", records: "100%", passed: true },
    ]
  },
}

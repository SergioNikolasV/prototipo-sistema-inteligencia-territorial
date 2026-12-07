import "server-only"
import type { DatasetType, EtlLoad } from "../../domain/etl-load"

export const SEEDED_ETL_LOADS: EtlLoad[] = [
  { id: "DEMO-003", file: "ejemplo_poblacion.csv", date: "2025-10-04T15:42:00Z", accepted: 24680, rejected: 0, divipolaPercentage: 100, status: "Exitoso" },
  { id: "DEMO-002", file: "ejemplo_oferta.xlsx", date: "2025-10-02T21:18:00Z", accepted: 8412, rejected: 38, divipolaPercentage: 99.5, status: "Ajustado" },
  { id: "DEMO-001", file: "ejemplo_con_errores.csv", date: "2025-09-30T14:06:00Z", accepted: 0, rejected: 0, divipolaPercentage: null, status: "Falla" },
]

export const DATASET_TYPES: DatasetType[] = [
  { value: "population", label: "Población víctima" },
  { value: "offer", label: "Oferta institucional" },
]

export const SIMULATED_PROCESSING_MS = 700

export type EtlStatus = "Exitoso" | "Ajustado" | "Falla"

export type EtlLoad = {
  id: string
  file: string
  /** Instante ISO de la carga. */
  date: string
  accepted: number
  rejected: number
  /** Porcentaje de filas con municipio identificado; `null` si no se leyó ninguna. */
  divipolaPercentage: number | null
  status: EtlStatus
}

/** Una regla incumplida en una carga. Nunca incluye el valor rechazado. */
export type EtlValidationResult = {
  rule: string
  column: string | null
  records: number
  /** Primeras filas afectadas, numeradas como en la hoja de cálculo. */
  sampleRows: number[]
  severity: "rejection" | "adjustment"
}

export type EtlUploadOutcome = {
  load: EtlLoad
  missingColumns: string[]
  unexpectedColumns: string[]
}

export type DatasetType = {
  value: string
  label: string
}

export const ACCEPTED_ETL_FILE = /\.(csv|xlsx)$/i

/** Peso máximo anunciado en la interfaz: 50 MB. */
export const MAX_ETL_FILE_BYTES = 50 * 1024 * 1024

export function isAcceptedEtlFile(fileName: string): boolean {
  return ACCEPTED_ETL_FILE.test(fileName)
}

export type EtlFileRejection = "invalid-extension" | "empty-file" | "file-too-large"

export type EtlFileValidation = { valid: true } | { valid: false; reason: EtlFileRejection }

/** Valida lo que se puede saber antes de procesar: extensión, archivo vacío y peso. */
export function validateEtlFile(file: { name: string; size: number }): EtlFileValidation {
  if (!isAcceptedEtlFile(file.name)) return { valid: false, reason: "invalid-extension" }
  if (file.size <= 0) return { valid: false, reason: "empty-file" }
  if (file.size > MAX_ETL_FILE_BYTES) return { valid: false, reason: "file-too-large" }
  return { valid: true }
}

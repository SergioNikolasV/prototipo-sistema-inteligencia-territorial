export type EtlStatus = "Exitoso" | "Ajustado" | "Falla"

export type EtlLoad = {
  id: string
  file: string
  date: string
  success: string
  rejected: string
  match: string
  status: EtlStatus
}

export type EtlValidationResult = {
  rule: string
  records: string
  passed: boolean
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

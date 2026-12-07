import type { ProcessFileInput } from "../../application/dto/etl.dto"

const MAX_NAME_LENGTH = 255

/** Valida la forma de lo que llega a la action. Las reglas de negocio las aplica el caso de uso. */
export function parseProcessFileInput(input: unknown): ProcessFileInput | null {
  if (typeof input !== "object" || input === null) return null
  const { fileName, size, datasetType } = input as Record<string, unknown>
  if (typeof fileName !== "string" || typeof datasetType !== "string" || typeof size !== "number") return null
  if (!Number.isSafeInteger(size) || size < 0) return null

  // Solo el nombre base y sin caracteres de control.
  const name = (fileName.split(/[\\/]/).pop() ?? "").replace(/\p{Cc}/gu, "").trim()
  if (!name || name.length > MAX_NAME_LENGTH) return null

  return { fileName: name, size, datasetType }
}

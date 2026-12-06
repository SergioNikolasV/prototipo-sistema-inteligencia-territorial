/**
 * Serializador CSV (RFC 4180) para las exportaciones.
 * - Entrecomilla los campos con coma, comilla, salto de línea o espacios en los extremos.
 * - Neutraliza la inyección de fórmulas en hojas de cálculo: un texto que empiece por = + - @ tab o CR
 *   se antepone con apóstrofo. Los números no se alteran.
 */
export type CsvCell = string | number | boolean | null | undefined

const FORMULA_PREFIX = /^[=+\-@\t\r]/

export function toCsvField(cell: CsvCell): string {
  if (cell === null || cell === undefined) return ""
  if (typeof cell === "number") return Number.isFinite(cell) ? String(cell) : ""
  let text = String(cell)
  if (typeof cell === "string" && FORMULA_PREFIX.test(text)) text = `'${text}`
  return /[",\r\n]|^\s|\s$/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function toCsv(header: readonly string[], rows: ReadonlyArray<readonly CsvCell[]>): string {
  return [header, ...rows].map((row) => row.map(toCsvField).join(",")).join("\n")
}

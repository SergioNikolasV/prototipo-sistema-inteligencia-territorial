/** Formato de cifras para pantalla, en español de Colombia. */
const NO_DATA = "Sin dato"

export const formatNumber = (value: number | null) => (value === null ? NO_DATA : value.toLocaleString("es-CO"))

export const formatPercent = (value: number | null) =>
  value === null ? NO_DATA : `${value.toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`

/** Pesos abreviados: «mil M» son miles de millones y «B», billones (10¹²). */
export function formatMoney(pesos: number): string {
  const units: Array<[number, string]> = [[1e12, " B"], [1e9, " mil M"], [1e6, " M"]]
  const [size, suffix] = units.find(([limit]) => pesos >= limit) ?? [1, ""]
  return `$${(pesos / size).toLocaleString("es-CO", { maximumFractionDigits: 1 })}${suffix}`
}

/** Fecha AAAA-MM-DD sin conversión de zona horaria. */
export function formatDay(day: string | null): string {
  if (!day) return NO_DATA
  const date = new Date(`${day.slice(0, 10)}T00:00:00Z`)
  return date.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
}

/** Instante ISO en hora de Colombia. */
export const formatDateTime = (instant: string) =>
  new Date(instant).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" })

export type BreachLevel = "high" | "medium" | "low"

/**
 * Umbrales de la leyenda del visor, sobre el porcentaje de brecha no cubierta:
 * baja < 20 % · media de 20 % a 35 % (inclusive) · alta > 35 %.
 * Pendiente de confirmación institucional (decisión D04 del plan integral).
 */
export const BREACH_THRESHOLDS = { medium: 20, high: 35 } as const

export function classifyBreach(uncoveredGapPercent: number): BreachLevel {
  if (!Number.isFinite(uncoveredGapPercent) || uncoveredGapPercent < 0 || uncoveredGapPercent > 100) {
    throw new RangeError(`La brecha debe estar entre 0 y 100, se recibió ${uncoveredGapPercent}`)
  }
  if (uncoveredGapPercent > BREACH_THRESHOLDS.high) return "high"
  if (uncoveredGapPercent >= BREACH_THRESHOLDS.medium) return "medium"
  return "low"
}

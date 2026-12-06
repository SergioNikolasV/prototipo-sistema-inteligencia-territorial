export type QualityScores = {
  /** Porcentaje de campos obligatorios no nulos (0–100). */
  completeness: number
  /** Porcentaje de registros con código DIVIPOLA válido (0–100). */
  consistency: number
  /** Porcentaje de valores con formato estandarizado (0–100). */
  validity: number
}

/** Ponderación publicada en la pantalla de calidad: 40 % + 35 % + 25 %. */
export const QUALITY_WEIGHTS: Readonly<Record<keyof QualityScores, number>> = {
  completeness: 0.4,
  consistency: 0.35,
  validity: 0.25,
}

const assertPercent = (name: string, value: number) => {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new RangeError(`${name} debe estar entre 0 y 100, se recibió ${value}`)
  }
}

/** Índice global de calidad (0–100), con un decimal. */
export function computeQualityIndex(scores: QualityScores): number {
  let total = 0
  for (const key of Object.keys(QUALITY_WEIGHTS) as Array<keyof QualityScores>) {
    assertPercent(key, scores[key])
    total += scores[key] * QUALITY_WEIGHTS[key]
  }
  return Math.round(total * 10) / 10
}

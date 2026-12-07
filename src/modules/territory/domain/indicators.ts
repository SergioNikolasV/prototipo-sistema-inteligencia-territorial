import type { BreachLevel } from "./breach-level"
import { classifyBreach } from "./breach-level"
import type { DivipolaCode } from "./divipola"

/** Cifras agregadas de un grupo: un territorio, un programa, un hecho o un año. */
export type GapIndicator = {
  /** DIVIPOLA, código de programa o de hecho, o año. */
  code: string
  name: string
  /** `null` cuando no aplica: las personas no se reparten por programa. */
  persons: number | null
  need: number
  slots: number
  uncovered: number
  /** Porcentaje de la necesidad sin cubrir; `null` es «sin dato», nunca 0 %. */
  gap: number | null
  level: BreachLevel | null
  /** Pesos colombianos. */
  assigned: number
  executed: number
}

export type TerritoryDashboard = {
  year: string | null
  /** Fecha de corte (AAAA-MM-DD). */
  cutoff: string | null
  municipalities: Record<DivipolaCode, GapIndicator>
  /** Por código de departamento (2 dígitos). */
  departments: Record<DivipolaCode, GapIndicator>
  /** Territorio seleccionado, o la nación. */
  summary: GapIndicator
  byProgram: GapIndicator[]
  trend: GapIndicator[]
}

export type MunicipalityProfile = {
  code: DivipolaCode
  name: string
  department: string
  year: string | null
  cutoff: string | null
  summary: GapIndicator
  byProgram: GapIndicator[]
  byEvent: GapIndicator[]
  trend: GapIndicator[]
  departmentSummary: GapIndicator
  nation: GapIndicator
}

/** Suma de grupos. La brecha es razón de sumas: lo que sobra en uno no oculta lo que falta en otro. */
export function aggregate(code: string, name: string, items: readonly GapIndicator[]): GapIndicator {
  const total = { persons: null as number | null, need: 0, comparable: 0, slots: 0, uncovered: 0, assigned: 0, executed: 0 }
  for (const item of items) {
    if (item.persons !== null) total.persons = (total.persons ?? 0) + item.persons
    total.need += item.need
    if (item.gap !== null) total.comparable += item.need
    total.slots += item.slots
    total.uncovered += item.uncovered
    total.assigned += item.assigned
    total.executed += item.executed
  }
  const { comparable, ...sums } = total
  const gap = comparable === 0 ? null : Math.round((1000 * total.uncovered) / comparable) / 10
  return { code, name, ...sums, gap, level: gap === null ? null : classifyBreach(gap) }
}

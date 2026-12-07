import "server-only"
import type { IndicatorRepository } from "../application/ports/indicator.repository"
import type { TerritoryRepository } from "../application/ports/territory.repository"
import { classifyBreach } from "../domain/breach-level"
import { departmentOf } from "../domain/divipola"
import { aggregate, type GapIndicator } from "../domain/indicators"
import type { Municipality } from "../domain/municipality"
import type { TerritorialFilters } from "../domain/territorial-filters"
import { CATALOGS } from "./catalog.repository.static"

const PROGRAMS = CATALOGS.program.slice(1)
const EVENTS = CATALOGS.event.slice(1)
const YEARS = CATALOGS.year.map((option) => option.value).sort()
/** Participación de cada hecho en las personas y de cada programa en la necesidad. */
const EVENT_SHARE = [0.7, 0.12, 0.08, 0.1]
const PROGRAM_SHARE = [0.3, 0.2, 0.35, 0.25]
const PROGRAM_OFFSET = [-4, 0, 6, -2]
const PESOS_PER_SLOT = 2_400_000

type Selection = { year: string; event: string; program: string }

const digitSeed = (code: string) => [...code].reduce((sum, digit) => sum + Number(digit), 0)

/** Cifras sintéticas y deterministas por código DIVIPOLA. No representan ningún territorio real. */
export function demoIndicator(code: string, name: string, { year, event, program }: Selection): GapIndicator {
  const seed = digitSeed(code)
  const eventShare = event === "all" ? 1 : (EVENT_SHARE[EVENTS.findIndex((item) => item.value === event)] ?? 0)
  const persons = Math.round((1840 + seed * 331) * eventShare)
  const baseGap = 10 + ((seed * 7) % 36) + (2025 - Number(year)) * 2

  const programs = PROGRAMS.flatMap((item, index) => {
    if (program !== "all" && item.value !== program) return []
    const need = Math.round(persons * PROGRAM_SHARE[index])
    const gap = Math.min(100, Math.max(0, baseGap + PROGRAM_OFFSET[index]))
    const uncovered = Math.round((need * gap) / 100)
    const slots = need - uncovered
    return [{
      code, name, persons: null, need, slots, uncovered, gap, level: classifyBreach(gap),
      assigned: slots * PESOS_PER_SLOT,
      executed: Math.round(slots * PESOS_PER_SLOT * (0.55 + (seed % 40) / 100)),
    }]
  })
  return { ...aggregate(code, name, programs), persons }
}

export class DemoIndicatorRepository implements IndicatorRepository {
  constructor(private readonly territory: TerritoryRepository) {}

  async getDashboard(filters: TerritorialFilters) {
    const places = await this.territory.listMunicipalities()
    const municipalities = Object.fromEntries(places.map((place) => [place.code, demoIndicator(place.code, place.name, filters)]))

    const grouped = new Map<string, Municipality[]>()
    for (const place of places) {
      const code = departmentOf(place.code)
      grouped.set(code, [...(grouped.get(code) ?? []), place])
    }
    const departments = Object.fromEntries(
      [...grouped].map(([code, items]) => [code, aggregate(code, items[0].department, items.map((item) => municipalities[item.code]))]),
    )

    const selected = places.filter(
      (place) =>
        (filters.department === "all" || departmentOf(place.code) === filters.department) &&
        (filters.municipality === "all" || place.code === filters.municipality),
    )
    const sum = (code: string, name: string, selection: Selection) =>
      aggregate(code, name, selected.map((place) => demoIndicator(place.code, place.name, selection)))

    return {
      year: filters.year,
      cutoff: `${filters.year}-12-31`,
      municipalities,
      departments,
      summary: sum("", "Selección", filters),
      byProgram: PROGRAMS.filter((item) => filters.program === "all" || item.value === filters.program).map((item) => ({
        ...sum(item.value, item.label, { ...filters, program: item.value }),
        persons: null,
      })),
      trend: YEARS.map((year) => sum(year, year, { ...filters, year })),
    }
  }

  async getMunicipalityProfile(code: string, year: string) {
    const places = await this.territory.listMunicipalities()
    const place = places.find((item) => item.code === code)
    if (!place) return null

    const all = { year, event: "all", program: "all" }
    const sum = (group: string, name: string, items: Municipality[]) =>
      aggregate(group, name, items.map((item) => demoIndicator(item.code, item.name, all)))
    const departmentCode = departmentOf(code)

    return {
      code,
      name: place.name,
      department: place.department,
      year,
      cutoff: `${year}-12-31`,
      summary: demoIndicator(code, place.name, all),
      byProgram: PROGRAMS.map((item) => ({
        ...demoIndicator(code, item.label, { ...all, program: item.value }),
        code: item.value,
        persons: null,
      })),
      byEvent: EVENTS.map((item) => ({ ...demoIndicator(code, item.label, { ...all, event: item.value }), code: item.value })),
      trend: YEARS.map((item) => ({ ...demoIndicator(code, item, { ...all, year: item }), code: item })),
      departmentSummary: sum(departmentCode, place.department, places.filter((item) => departmentOf(item.code) === departmentCode)),
      nation: sum("", "Colombia", places),
    }
  }
}

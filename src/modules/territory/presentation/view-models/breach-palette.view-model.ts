import type { BreachLevelDto } from "../../application/dto/territory.dto"

export const BREACH_COLORS: Record<BreachLevelDto, string> = {
  high: "#A80521",
  medium: "#B56E00",
  low: "#068460",
}

const NO_DATA_COLOR = "#9AA3AF"

export const breachColor = (level: BreachLevelDto | null | undefined) => (level ? BREACH_COLORS[level] : NO_DATA_COLOR)

export const breachLabel = (level: BreachLevelDto | null) =>
  level ? { high: "Alta", medium: "Media", low: "Baja" }[level] : "Sin dato"

export const MAP_COLORS = {
  selected: "#0943B5",
  hovered: "#FFAB00",
  stroke: "#FFFFFF",
} as const

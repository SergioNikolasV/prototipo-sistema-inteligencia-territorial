import type { BreachLevelDto } from "../../application/dto/territory.dto"

export const BREACH_COLORS: Record<BreachLevelDto, string> = {
  high: "#A80521",
  medium: "#B56E00",
  low: "#068460",
}

export const MAP_COLORS = {
  selected: "#0943B5",
  hovered: "#FFAB00",
  stroke: "#FFFFFF",
} as const
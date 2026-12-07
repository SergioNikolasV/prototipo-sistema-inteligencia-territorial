import type { TerritoryBoundaries } from "../../domain/boundaries"
import type { DivipolaCode } from "../../domain/divipola"

export type RawFeatureCollection = {
  features: Array<{ geometry: unknown; properties: Record<string, unknown> }>
}

export function toDepartmentCode(raw: unknown): DivipolaCode
export function normalizeCollection(collection: RawFeatureCollection): TerritoryBoundaries

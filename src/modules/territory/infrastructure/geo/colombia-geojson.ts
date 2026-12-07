import "server-only"
import departmentsGeo from "@john-guerra/geo-colombia/geojson/departments"
import municipalitiesGeo from "@john-guerra/geo-colombia/geojson/municipalities"
import type { TerritoryBoundaries } from "../../domain/boundaries"
import type { TerritoryLayer } from "../../domain/territory-layer"
import { normalizeCollection, toDepartmentCode, type RawFeatureCollection } from "./dane-features.mjs"

const rawCollections: Record<TerritoryLayer, RawFeatureCollection> = {
  municipality: municipalitiesGeo as unknown as RawFeatureCollection,
  department: departmentsGeo as unknown as RawFeatureCollection,
}

const cache = new Map<TerritoryLayer, TerritoryBoundaries>()

export function loadBoundaries(layer: TerritoryLayer): TerritoryBoundaries {
  let boundaries = cache.get(layer)
  if (!boundaries) {
    boundaries = normalizeCollection(rawCollections[layer])
    cache.set(layer, boundaries)
  }
  return boundaries
}

export function loadDepartmentNames(): Map<string, string> {
  return new Map(rawCollections.department.features.map(({ properties }) => [toDepartmentCode(properties.DPTO_CCDGO), String(properties.DPTO_CNMBR ?? "Colombia")]))
}

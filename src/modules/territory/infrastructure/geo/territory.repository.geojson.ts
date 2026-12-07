import "server-only"
import type { TerritoryRepository } from "../../application/ports/territory.repository"
import type { Municipality } from "../../domain/municipality"
import { loadBoundaries, loadDepartmentNames } from "./colombia-geojson"
import { toTitleCase } from "./title-case"

export class GeoJsonTerritoryRepository implements TerritoryRepository {
  async listMunicipalities(): Promise<Municipality[]> {
    const departments = loadDepartmentNames()
    const unique = new Map<string, Municipality>()
    for (const { properties } of loadBoundaries("municipality").features) {
      if (!unique.has(properties.code)) unique.set(properties.code, {
        code: properties.code,
        name: toTitleCase(properties.name),
        department: toTitleCase(departments.get(properties.departmentCode) ?? "Colombia"),
      })
    }
    return [...unique.values()]
  }
}

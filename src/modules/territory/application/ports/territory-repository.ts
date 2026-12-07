import type { Municipality } from "../../domain/municipality"

export interface TerritoryRepository {
  listMunicipalities(): Promise<Municipality[]>
}

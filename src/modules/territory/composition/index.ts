import "server-only"
import { getMapDashboard as makeGetMapDashboard } from "../application/use-cases/queries/get-map-dashboard"
import { getWorkspaceCatalog as makeGetWorkspaceCatalog } from "../application/use-cases/queries/get-workspace-catalog"
import { MockCatalogRepository } from "../infrastructure/catalog.mock-repository"
import { GeoJsonTerritoryRepository } from "../infrastructure/geo/geojson-territory.repository"
import { MockIndicatorRepository } from "../infrastructure/indicator.mock-repository"

const territoryRepository = new GeoJsonTerritoryRepository()
const catalogRepository = new MockCatalogRepository()
const indicatorRepository = new MockIndicatorRepository(() => territoryRepository.listFeatureCodes())

export const getWorkspaceCatalog = makeGetWorkspaceCatalog(territoryRepository, catalogRepository)
export const getMapDashboard = makeGetMapDashboard(territoryRepository, indicatorRepository, catalogRepository)

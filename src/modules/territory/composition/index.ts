import "server-only"
import { getMapDashboard as makeGetMapDashboard } from "../application/use-cases/queries/get-map-dashboard.use-case"
import { getWorkspaceCatalog as makeGetWorkspaceCatalog } from "../application/use-cases/queries/get-workspace-catalog.use-case"
import { MockCatalogRepository } from "../infrastructure/catalog.repository.mock"
import { GeoJsonTerritoryRepository } from "../infrastructure/geo/territory.repository.geojson"
import { MockIndicatorRepository } from "../infrastructure/indicator.repository.mock"

const territoryRepository = new GeoJsonTerritoryRepository()
const catalogRepository = new MockCatalogRepository()
const indicatorRepository = new MockIndicatorRepository(() => territoryRepository.listFeatureCodes())

export const getWorkspaceCatalog = makeGetWorkspaceCatalog(territoryRepository, catalogRepository)
export const getMapDashboard = makeGetMapDashboard(territoryRepository, indicatorRepository, catalogRepository)

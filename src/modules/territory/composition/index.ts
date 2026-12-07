import "server-only"
import { getSessionToken } from "@/modules/identity"
import { createApiClient } from "@/shared/infrastructure/api-client"
import { env } from "@/shared/infrastructure/env"
import { getMapDashboard as makeGetMapDashboard } from "../application/use-cases/queries/get-map-dashboard.use-case"
import { getMunicipalityProfile as makeGetProfile } from "../application/use-cases/queries/get-municipality-profile.use-case"
import { getWorkspaceCatalog as makeGetWorkspaceCatalog } from "../application/use-cases/queries/get-workspace-catalog.use-case"
import { staticCatalogRepository } from "../infrastructure/catalog.repository.static"
import { GeoJsonTerritoryRepository } from "../infrastructure/geo/territory.repository.geojson"
import { DemoIndicatorRepository } from "../infrastructure/indicator.repository.demo"
import { HttpIndicatorRepository } from "../infrastructure/indicator.repository.http"

const territoryRepository = new GeoJsonTerritoryRepository()
const indicatorRepository = env.apiUrl
  ? new HttpIndicatorRepository(createApiClient(getSessionToken))
  : new DemoIndicatorRepository(territoryRepository)

export const isDemoData = !env.apiUrl
export const getWorkspaceCatalog = makeGetWorkspaceCatalog(territoryRepository, staticCatalogRepository)
export const getMapDashboard = makeGetMapDashboard(territoryRepository, indicatorRepository, staticCatalogRepository)
export const getMunicipalityProfile = makeGetProfile(indicatorRepository, staticCatalogRepository)

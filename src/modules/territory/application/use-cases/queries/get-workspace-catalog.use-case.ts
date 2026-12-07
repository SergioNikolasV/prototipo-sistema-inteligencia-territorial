import type { ActorDto } from "@/modules/identity"
import { fail, ok, type Result } from "@/shared/kernel/result"
import { buildFilterCatalogs } from "../../../domain/territorial-filters"
import type { WorkspaceCatalogDto } from "../../dto/territory.dto"
import type { CatalogRepository } from "../../ports/catalog.repository"
import type { TerritoryRepository } from "../../ports/territory.repository"

/** Lo que necesitan el buscador y el panel de filtros de la consola. */
export const getWorkspaceCatalog =
  (territory: TerritoryRepository, catalog: CatalogRepository) =>
  async (actor: ActorDto | null): Promise<Result<WorkspaceCatalogDto, "unauthenticated">> => {
    if (!actor) return fail("unauthenticated")
    const [places, options] = await Promise.all([territory.listMunicipalities(), catalog.getCatalogs()])
    return ok({ places, catalogs: buildFilterCatalogs(places, options) })
  }

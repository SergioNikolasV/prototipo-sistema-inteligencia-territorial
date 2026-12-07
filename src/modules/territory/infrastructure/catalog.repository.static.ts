import "server-only"
import type { CatalogRepository } from "../application/ports/catalog.repository"
import type { FilterOptionCatalogs } from "../domain/territorial-filters"

/**
 * Catálogos del contrato de datos (versión 1). Los códigos son los de la base:
 * ver `backend/app/modules/etl/domain/contract.py` y `supabase/migrations/`.
 */
export const CATALOGS: FilterOptionCatalogs = {
  year: ["2025", "2024", "2023"].map((year) => ({ value: year, label: year })),
  event: [
    { value: "all", label: "Todos los hechos" },
    { value: "DESPLAZAMIENTO_FORZADO", label: "Desplazamiento forzado" },
    { value: "HOMICIDIO", label: "Homicidio" },
    { value: "DESAPARICION_FORZADA", label: "Desaparición forzada" },
    { value: "CONFINAMIENTO", label: "Confinamiento" },
  ],
  program: [
    { value: "all", label: "Todos los programas" },
    { value: "AYUDA_HUMANITARIA", label: "Ayuda humanitaria" },
    { value: "EDUCACION", label: "Educación" },
    { value: "VIVIENDA", label: "Vivienda" },
    { value: "REPARACION", label: "Reparación" },
  ],
}

export const staticCatalogRepository: CatalogRepository = { getCatalogs: async () => CATALOGS }

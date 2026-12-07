"use client"

import { createContext, useContext, useState, useTransition, type ReactNode } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2 } from "lucide-react"
import { DEFAULT_FILTERS, resolveFilters } from "../../application/client-rules"
import type { FilterCatalogsDto, FilterKeyDto, MunicipalityDto, TerritorialFiltersDto } from "../../application/dto/territory.dto"
import { parseFilterParams, toFilterQuery } from "../view-models/filter-params.view-model"

const MAP_ROUTE = "/mapa"

type TerritoryWorkspaceState = {
  places: MunicipalityDto[]
  catalogs: FilterCatalogsDto
  /** Lo que muestra el panel; solo rige cuando se aplica y pasa a la URL. */
  draft: TerritorialFiltersDto
  setDraftFilter: (key: FilterKeyDto, value: string) => void
  applyFilters: () => void
  clearFilters: () => void
  searchCode: string
  selectMunicipality: (code: string) => void
  /** Cambia en cada «aplicar» o «limpiar», aunque la URL quede igual. */
  revision: number
}

const TerritoryContext = createContext<TerritoryWorkspaceState | null>(null)

export function useTerritoryWorkspace(): TerritoryWorkspaceState {
  const state = useContext(TerritoryContext)
  if (!state) throw new Error("useTerritoryWorkspace debe usarse dentro de <TerritoryWorkspace>")
  return state
}

type TerritoryWorkspaceProps = {
  places: MunicipalityDto[]
  catalogs: FilterCatalogsDto
  children: ReactNode
}

/** Estado que comparten el buscador, el panel de filtros y el visor. */
export function TerritoryWorkspace({ places, catalogs, children }: TerritoryWorkspaceProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [draft, setDraft] = useState<TerritorialFiltersDto>(DEFAULT_FILTERS)
  const [searchCode, setSearchCode] = useState("")
  const [revision, setRevision] = useState(0)
  const [toast, setToast] = useState("")
  const [, startTransition] = useTransition()

  // En el visor manda la URL (enlaces compartidos, atrás y adelante).
  const query = searchParams.toString()
  const [syncedQuery, setSyncedQuery] = useState<string | null>(null)
  if (pathname === MAP_ROUTE && query !== syncedQuery) {
    setSyncedQuery(query)
    setDraft(resolveFilters(parseFilterParams(Object.fromEntries(searchParams)), catalogs))
  }

  function showToast(message: string, duration: number) {
    setToast(message)
    window.setTimeout(() => setToast(""), duration)
  }

  /** La navegación y la señal van en la misma transición para que el visor reciba ambas a la vez. */
  function commit(href: string | null) {
    startTransition(() => {
      setSearchCode("")
      setRevision((value) => value + 1)
      if (href) router.push(href, { scroll: pathname !== MAP_ROUTE })
    })
  }

  const state: TerritoryWorkspaceState = {
    places,
    catalogs,
    draft,
    searchCode,
    revision,
    setDraftFilter: (key, value) => setDraft((current) => ({ ...current, [key]: value })),
    applyFilters: () => {
      showToast("Filtros aplicados a los indicadores territoriales", 3000)
      commit(`${MAP_ROUTE}?${toFilterQuery(draft)}`)
    },
    clearFilters: () => {
      setDraft(DEFAULT_FILTERS)
      showToast("Filtros restablecidos", 2500)
      commit(pathname === MAP_ROUTE ? MAP_ROUTE : null)
    },
    selectMunicipality: (code) => {
      setSearchCode(code)
      if (pathname !== MAP_ROUTE) router.push(MAP_ROUTE)
    },
  }

  return (
    <TerritoryContext.Provider value={state}>
      {children}
      {toast && <div className="toast-message" role="status"><CheckCircle2 size={16} /> {toast}</div>}
    </TerritoryContext.Provider>
  )
}

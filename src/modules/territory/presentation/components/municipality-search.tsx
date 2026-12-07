"use client"

import { useMemo, useState } from "react"
import { GovArrowUpRightIcon, GovCloseIcon, GovMapMarkerIcon, GovSearchIcon } from "@/shared/ui/govco-icons"
import { searchMunicipalities } from "../view-models/municipality-search.view-model"
import { useTerritoryWorkspace } from "./territory-workspace"

export function MunicipalitySearch() {
  const { places, selectMunicipality } = useTerritoryWorkspace()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const matches = useMemo(() => searchMunicipalities(places, query), [places, query])

  return (
    <div className="global-search-wrap" role="search">
      <input
        aria-label="Buscar municipio por nombre o código DIVIPOLA"
        placeholder="Buscar municipio o código DIVIPOLA…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false)
        }}
      />
      {query && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={() => {
            setQuery("")
            setOpen(false)
          }}
          aria-label="Borrar búsqueda"
        >
          <GovCloseIcon size={14} />
        </button>
      )}
      <span className="search-sep" aria-hidden="true" />
      <button type="button" className="search-submit-circle" onClick={() => setOpen(true)} aria-label="Ejecutar búsqueda">
        <GovSearchIcon size={16} />
      </button>

      {open && matches.length > 0 && (
        <div className="search-popover" role="listbox" aria-label="Municipios sugeridos">
          {matches.map((place) => (
            <button
              key={place.code}
              role="option"
              aria-selected="false"
              type="button"
              onClick={() => {
                setQuery(`${place.name} · ${place.code}`)
                setOpen(false)
                selectMunicipality(place.code)
              }}
            >
              <GovMapMarkerIcon size={16} />
              <span>
                {place.name}
                <small>{place.department} · {place.code}</small>
              </span>
              <GovArrowUpRightIcon size={14} className="search-option-arrow" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

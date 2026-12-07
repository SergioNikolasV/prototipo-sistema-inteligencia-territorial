"use client"

import { useEffect, useState } from "react"
import type { TerritoryBoundariesDto, TerritoryLayerDto } from "../../application/dto/territory.dto"

const requests = new Map<TerritoryLayerDto, Promise<TerritoryBoundariesDto>>()

/** Una sola descarga por capa mientras viva la pestaña; si falla, se puede reintentar. */
function fetchBoundaries(layer: TerritoryLayerDto) {
  let request = requests.get(layer)
  if (!request) {
    request = fetch(`/geo/${layer}.json`).then((response) => {
      if (!response.ok) throw new Error(`geo ${response.status}`)
      return response.json() as Promise<TerritoryBoundariesDto>
    })
    request.catch(() => requests.delete(layer))
    requests.set(layer, request)
  }
  return request
}

export function useBoundaries(layer: TerritoryLayerDto) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; data: TerritoryBoundariesDto | null } | null>(null)
  const key = `${layer}:${attempt}`

  useEffect(() => {
    let active = true
    fetchBoundaries(layer).then(
      (data) => active && setResult({ key, data }),
      () => active && setResult({ key, data: null }),
    )
    return () => {
      active = false
    }
  }, [layer, key])

  const current = result?.key === key ? result : null
  return {
    data: current?.data ?? null,
    failed: current !== null && current.data === null,
    retry: () => setAttempt((value) => value + 1),
  }
}

"use client"

import { useEffect } from "react"
import { StatusScreen } from "./status-screen"

type ErrorStateProps = {
  error: unknown
  retry: () => void
}

/**
 * Recuperación ante fallos inesperados. No muestra el mensaje del error para no exponer detalles internos;
 * el `digest` permite localizarlo en los registros del servidor.
 */
export function ErrorState({ error, retry }: ErrorStateProps) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : ""

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div role="alert">
      <StatusScreen
        title="No pudimos mostrar esta información"
        description={`Ocurrió un error inesperado. Intenta de nuevo; si continúa, informa al equipo de soporte.${digest ? ` Código: ${digest}.` : ""}`}
      >
        <button type="button" className="primary-button" onClick={() => retry()}>
          Reintentar
        </button>
      </StatusScreen>
    </div>
  )
}

"use client"

import { useState, useTransition } from "react"
import { downloadCsv } from "@/shared/lib/download-csv"
import { exportAuditAction } from "../actions/audit.actions"

export function useAuditExport() {
  const [error, setError] = useState("")
  const [isExporting, startTransition] = useTransition()

  const exportAudit = (source?: string) =>
    startTransition(async () => {
      setError("")
      try {
        const result = await exportAuditAction(source)
        if (result.ok) downloadCsv(result.fileName, result.content)
        else setError(result.message)
      } catch {
        setError("No se pudo generar el reporte. Intenta de nuevo.")
      }
    })

  return { exportAudit, isExporting, error }
}

"use client"

import { GovDownloadIcon } from "@/shared/ui/govco-icons"
import { useAuditExport } from "../hooks/use-audit-export"

export function ExportReportButton() {
  const { exportAudit, isExporting, error } = useAuditExport()
  return (
    <>
      <button className="outline-button" type="button" disabled={isExporting} onClick={() => exportAudit()}>
        <GovDownloadIcon size={15} /> Descargar reporte
      </button>
      {error && <p className="export-error" role="alert">{error}</p>}
    </>
  )
}

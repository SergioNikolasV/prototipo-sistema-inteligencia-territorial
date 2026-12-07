import type { EtlLoadDto as EtlLoad } from "../../application/dto/etl.dto"
import { toCsv } from "@/shared/lib/csv"
import { downloadCsv } from "@/shared/lib/download-csv"

export function exportLoadHistory(loads: EtlLoad[]) {
  const rows = loads.map((row) => [row.id, row.file, row.date, row.success, row.rejected, row.match, row.status])
  downloadCsv(
    "historial-cargas-rni.csv",
    toCsv(["ID", "Archivo", "Fecha", "Exitosos", "Rechazados", "Homologación DIVIPOLA", "Estado"], rows),
  )
}

export function exportLoadReceipt(row: EtlLoad) {
  const safeId = row.id.toLowerCase().replace(/[^a-z0-9-_]/g, "-")
  const header = [
    "Entidad", "Módulo", "ID Carga", "Archivo Procesado", "Fecha y Hora",
    "Registros Exitosos", "Registros Rechazados", "Homologación DIVIPOLA", "Estado",
  ]
  const values = [
    "Unidad para las Víctimas (RNI)",
    "Sistema de Inteligencia Territorial - Módulo III",
    row.id, row.file, row.date, row.success, row.rejected, row.match, row.status,
  ]
  downloadCsv(`comprobante-carga-${safeId}.csv`, toCsv(header, [values]))
}

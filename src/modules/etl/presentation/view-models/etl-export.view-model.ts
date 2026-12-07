import type { EtlLoadDto as EtlLoad } from "../../application/dto/etl.dto"
import { toCsv } from "@/shared/lib/csv"
import { downloadCsv } from "@/shared/lib/download-csv"
import { formatDateTime } from "@/shared/lib/format"

const HEADER = ["ID Carga", "Archivo", "Fecha y hora", "Registros exitosos", "Registros rechazados", "Homologación DIVIPOLA %", "Estado"]

const toRow = (row: EtlLoad) => [row.id, row.file, formatDateTime(row.date), row.accepted, row.rejected, row.divipolaPercentage, row.status]

export function exportLoadHistory(loads: EtlLoad[]) {
  downloadCsv("historial-cargas-rni.csv", toCsv(HEADER, loads.map(toRow)))
}

export function exportLoadReceipt(row: EtlLoad) {
  const safeId = row.id.toLowerCase().replace(/[^a-z0-9-_]/g, "-")
  downloadCsv(`comprobante-carga-${safeId}.csv`, toCsv(HEADER, [toRow(row)]))
}

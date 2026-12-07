"use client"

import { useState } from "react"
import { GovArrowUpRightIcon, GovDownloadIcon, GovFileIcon } from "@/shared/ui/govco-icons"
import { formatDateTime, formatNumber, formatPercent } from "@/shared/lib/format"
import type { EtlLoadDto as EtlLoad } from "../../application/dto/etl.dto"
import { exportLoadHistory, exportLoadReceipt } from "../view-models/etl-export.view-model"
import { StatusPill } from "./status-pill"

export function LoadsTable({ loads, onSelect }: { loads: EtlLoad[]; onSelect: (row: EtlLoad) => void }) {
  const [downloadedId, setDownloadedId] = useState("")

  const handleDownloadReceipt = (row: EtlLoad) => {
    exportLoadReceipt(row)
    setDownloadedId(row.id)
  }

  return (
    <section className="panel etl-history-panel">
      <div className="panel-header">
        <div>
          <h2>Historial de cargas</h2>
          <p>Seguimiento de ingestas y homologación de códigos DIVIPOLA.</p>
        </div>
        <button className="outline-button" type="button" onClick={() => exportLoadHistory(loads)}>
          <GovDownloadIcon size={16} /> Exportar historial
        </button>
      </div>
      {downloadedId && (
        <div
          className="filter-applied-note"
          role="status"
          aria-live="polite"
          style={{ marginBottom: "0.75rem" }}
        >
          <GovDownloadIcon size={15} /> Comprobante de la carga <strong>{downloadedId}</strong> descargado.
        </div>
      )}
      <div className="table-scroll">
        <table className="data-table etl-table">
          <thead>
            <tr>
              <th>ID CARGA</th>
              <th>ARCHIVO</th>
              <th>FECHA / HORA</th>
              <th>EXITOSOS</th>
              <th>RECHAZADOS</th>
              <th>DIVIPOLA</th>
              <th>ESTADO</th>
              <th>ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {loads.map((row) => (
              <tr key={row.id}>
                <td>
                  <span className="mono-id">{row.id}</span>
                </td>
                <td>
                  <span className="file-cell">
                    <GovFileIcon size={16} />
                    {row.file}
                  </span>
                </td>
                <td>{formatDateTime(row.date)}</td>
                <td className="number-cell">{formatNumber(row.accepted)}</td>
                <td className="number-cell">{formatNumber(row.rejected)}</td>
                <td>{formatPercent(row.divipolaPercentage)}</td>
                <td>
                  <StatusPill status={row.status} />
                </td>
                <td>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "0.65rem" }}>
                    <button type="button" className="table-action" onClick={() => onSelect(row)}>
                      Ver log <GovArrowUpRightIcon size={13} />
                      <span className="sr-only"> de {row.id}</span>
                    </button>
                    <button
                      type="button"
                      className="gov-row-download-btn"
                      onClick={() => handleDownloadReceipt(row)}
                      title={`Descargar comprobante (${row.id})`}
                      aria-label={`Descargar comprobante de la carga ${row.id}`}
                    >
                      <GovDownloadIcon size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>{loads.length ? `Mostrando ${loads.length} cargas recientes` : "Aún no hay cargas"}</span>
      </div>
    </section>
  )
}
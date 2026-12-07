"use client"

import {
  GovCheckCircleIcon,
  GovClipboardListIcon,
  GovCloseIcon,
  GovExclamationTriangleIcon,
  GovShieldCheckIcon,
} from "@/shared/ui/govco-icons"
import { formatNumber } from "@/shared/lib/format"
import type { EtlLoadDto } from "../../application/dto/etl.dto"
import type { ValidationLogState } from "../actions/etl.action"
import { describeValidation } from "../view-models/etl-messages.view-model"
import { StatusPill } from "./status-pill"

type ExceptionModalProps = {
  row: EtlLoadDto | null
  /** `null` mientras se consulta. */
  log: ValidationLogState | null
  onClose: () => void
}

export function ExceptionModal({ row, log, onClose }: ExceptionModalProps) {
  if (!row) return null
  return (
    <div className="modal-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="exception-modal" role="dialog" aria-modal="true" aria-labelledby="exception-title">
        <div className="modal-header">
          <div className="modal-icon"><GovClipboardListIcon size={20} /></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar detalle de log"><GovCloseIcon size={18} /></button>
        </div>
        <p className="eyebrow">DETALLE DE PROCESAMIENTO · {row.id}</p>
        <h2 id="exception-title">Log de excepciones</h2>
        <p className="modal-description">Validaciones sintácticas y homologación DIVIPOLA para <strong>{row.file}</strong>.</p>
        <div className="exception-summary">
          <div><span>Estado</span><StatusPill status={row.status} /></div>
          <div><span>Registros exitosos</span><strong>{formatNumber(row.accepted)}</strong></div>
          <div><span>Registros rechazados</span><strong>{formatNumber(row.rejected)}</strong></div>
        </div>
        <div className="exception-list">
          <div className="exception-list-head"><span>VALIDACIÓN</span><span>REGISTROS</span></div>
          {!log && <div role="status"><span>Consultando validaciones…</span></div>}
          {log && !log.ok && <div role="alert"><span>{log.message}</span></div>}
          {log?.ok && log.rows.length === 0 && (
            <div><GovCheckCircleIcon size={16} /><span>Todas las filas superaron las validaciones</span></div>
          )}
          {log?.ok && log.rows.map((validation) => (
            <div key={`${validation.rule}-${validation.column}`}>
              {validation.severity === "adjustment" ? <GovCheckCircleIcon size={16} /> : <GovExclamationTriangleIcon size={16} />}
              <span>{describeValidation(validation)}</span>
              <strong>{formatNumber(validation.records)}</strong>
            </div>
          ))}
        </div>
        <div className="modal-privacy">
          <GovShieldCheckIcon size={16} />
          <span>El log guarda la fila, la columna y la regla; nunca el valor rechazado.</span>
        </div>
        <button type="button" className="primary-button modal-close-button" onClick={onClose}>Entendido</button>
      </section>
    </div>
  )
}
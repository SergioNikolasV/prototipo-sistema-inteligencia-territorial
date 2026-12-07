"use client"

import { useRef, useState, useTransition } from "react"
import { PageHeading } from "@/shared/ui/page-heading"
import { PrivacyFootnote } from "@/shared/ui/privacy-footnote"
import type { EtlLoadDto, EtlWorkspaceDto, ProcessFileInput } from "../../application/dto/etl.dto"
import { getValidationLogAction, processFileAction, type ValidationLogState } from "../actions/etl.action"
import { ExceptionModal } from "./exception-modal"
import { LoadsTable } from "./loads-table"
import { PrivacyBanner } from "./privacy-banner"
import { UploadPanel, type SelectedFile } from "./upload-panel"

const UNEXPECTED_ERROR = "No se pudo completar la operación. Intenta de nuevo."

export function EtlDashboard({ loads, datasetTypes }: EtlWorkspaceDto) {
  const [file, setFile] = useState<SelectedFile | null>(null)
  const [processError, setProcessError] = useState("")
  const [isProcessing, startProcessing] = useTransition()
  const [selectedRow, setSelectedRow] = useState<EtlLoadDto | null>(null)
  const [log, setLog] = useState<ValidationLogState | null>(null)
  const requestedLog = useRef("")

  function selectFile(next: SelectedFile | null) {
    setProcessError("")
    setFile(next)
  }

  function process(datasetType: ProcessFileInput["datasetType"]) {
    if (!file || isProcessing) return
    startProcessing(async () => {
      try {
        const result = await processFileAction({ fileName: file.name, size: file.size, datasetType })
        if (result.ok) selectFile(null)
        else setProcessError(result.message)
      } catch {
        setProcessError(UNEXPECTED_ERROR)
      }
    })
  }

  async function openLog(row: EtlLoadDto) {
    requestedLog.current = row.id
    setSelectedRow(row)
    setLog(null)
    const result = await getValidationLogAction(row.id).catch((): ValidationLogState => ({ ok: false, message: UNEXPECTED_ERROR }))
    // Si entretanto se abrió otra carga, esta respuesta ya no corresponde.
    if (requestedLog.current === row.id) setLog(result)
  }

  return (
    <>
      <PageHeading eyebrow="GESTIÓN DE FUENTES" title="Carga y homologación ETL" description="Ingesta controlada, anonimización y validación de información territorial." right={<span className="etl-queue-badge"><span /> 2 procesos en cola</span>} />
      <UploadPanel
        datasetTypes={datasetTypes}
        fileName={file?.name ?? ""}
        isProcessing={isProcessing}
        processError={processError}
        onFileChange={selectFile}
        onProcess={process}
      />
      <PrivacyBanner />
      <LoadsTable loads={loads} onSelect={openLog} />
      <PrivacyFootnote
        message="El contenido de los archivos no sale de tu equipo en este prototipo; solo se registran su nombre, peso y tipo. No cargues información personal real."
        action="Política de datos"
      />
      <ExceptionModal row={selectedRow} log={log} onClose={() => setSelectedRow(null)} />
    </>
  )
}

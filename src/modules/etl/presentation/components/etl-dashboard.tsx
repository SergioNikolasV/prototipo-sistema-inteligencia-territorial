"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { PageHeading } from "@/shared/ui/page-heading"
import { PrivacyFootnote } from "@/shared/ui/privacy-footnote"
import type { EtlLoadDto, EtlWorkspaceDto } from "../../application/dto/etl.dto"
import { getValidationLogAction, type ValidationLogState } from "../actions/etl.action"
import type { UploadResponse } from "../handlers/upload.handler"
import { ExceptionModal } from "./exception-modal"
import { LoadsTable } from "./loads-table"
import { PrivacyBanner } from "./privacy-banner"
import { UploadPanel } from "./upload-panel"

const UNEXPECTED_ERROR = "No se pudo completar la operación. Intenta de nuevo."

export function EtlDashboard({ loads, datasetTypes, canUpload, isDemo }: EtlWorkspaceDto & { isDemo: boolean }) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [processError, setProcessError] = useState("")
  const [isProcessing, startProcessing] = useTransition()
  const [selectedRow, setSelectedRow] = useState<EtlLoadDto | null>(null)
  const [log, setLog] = useState<ValidationLogState | null>(null)
  const requestedLog = useRef("")

  function selectFile(next: File | null) {
    setProcessError("")
    setFile(next)
  }

  function process(datasetType: string) {
    if (!file || isProcessing) return
    startProcessing(async () => {
      try {
        const body = new FormData()
        body.set("datasetType", datasetType)
        body.set("file", file)
        const response = await fetch("/api/etl/loads", { method: "POST", body })
        const result = (await response.json()) as UploadResponse
        if (result.ok) selectFile(null)
        else setProcessError(result.message)
        // Una carga fallida también queda en el historial.
        router.refresh()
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
      <PageHeading eyebrow="GESTIÓN DE FUENTES" title="Carga y homologación ETL" description="Ingesta controlada, anonimización y validación de información territorial." />
      {canUpload ? (
        <UploadPanel
          datasetTypes={datasetTypes}
          fileName={file?.name ?? ""}
          isDemo={isDemo}
          isProcessing={isProcessing}
          processError={processError}
          onFileChange={selectFile}
          onProcess={process}
        />
      ) : (
        <p className="filter-applied-note" role="note">Tu perfil puede consultar el historial. Solo el Administrador carga archivos.</p>
      )}
      <PrivacyBanner isDemo={isDemo} />
      <LoadsTable loads={loads} onSelect={openLog} />
      <PrivacyFootnote
        message={
          isDemo
            ? "Modo demostración: el archivo no se lee ni se guarda. No cargues información personal real."
            : "Carga solo información agregada. Un archivo con columnas personales se rechaza completo y no se guarda."
        }
        action="Política de datos"
      />
      <ExceptionModal row={selectedRow} log={log} onClose={() => setSelectedRow(null)} />
    </>
  )
}

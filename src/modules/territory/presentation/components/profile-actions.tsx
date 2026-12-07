"use client"

import { downloadCsv } from "@/shared/lib/download-csv"
import { GovDownloadIcon, GovFileIcon } from "@/shared/ui/govco-icons"
import type { MunicipalityProfileDto } from "../../application/dto/territory.dto"
import { toProfileCsv } from "../view-models/profile-export.view-model"

export function ProfileActions({ profile }: { profile: MunicipalityProfileDto }) {
  return (
    <>
      <button className="outline-button" type="button" onClick={() => downloadCsv(`ficha-${profile.code}-${profile.year}.csv`, toProfileCsv(profile))}>
        <GovDownloadIcon size={16} /> Descargar CSV
      </button>
      <button className="outline-button" type="button" onClick={() => window.print()}>
        <GovFileIcon size={16} /> Imprimir o guardar PDF
      </button>
    </>
  )
}

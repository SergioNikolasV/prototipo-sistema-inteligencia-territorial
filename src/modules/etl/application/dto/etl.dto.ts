import type { DatasetType, EtlFileRejection, EtlLoad, EtlStatus, EtlValidationResult } from "../../domain/etl-load"

export type EtlLoadDto = EtlLoad
export type EtlStatusDto = EtlStatus
export type DatasetTypeDto = DatasetType
export type EtlValidationDto = EtlValidationResult
export type EtlFileRejectionDto = EtlFileRejection

export type EtlWorkspaceDto = {
  loads: EtlLoadDto[]
  datasetTypes: DatasetTypeDto[]
}

/** Solo metadatos: el contenido del archivo no se transmite en esta etapa. */
export type ProcessFileInput = {
  fileName: string
  size: number
  datasetType: string
}

import type {
  DatasetType,
  EtlFileRejection,
  EtlLoad,
  EtlStatus,
  EtlUploadOutcome,
  EtlValidationResult,
} from "../../domain/etl-load"

export type EtlLoadDto = EtlLoad
export type EtlStatusDto = EtlStatus
export type DatasetTypeDto = DatasetType
export type EtlValidationDto = EtlValidationResult
export type EtlFileRejectionDto = EtlFileRejection
export type EtlUploadOutcomeDto = EtlUploadOutcome

export type EtlWorkspaceDto = {
  loads: EtlLoadDto[]
  datasetTypes: DatasetTypeDto[]
  canUpload: boolean
}

export type ProcessFileInput = {
  fileName: string
  size: number
  datasetType: string
}

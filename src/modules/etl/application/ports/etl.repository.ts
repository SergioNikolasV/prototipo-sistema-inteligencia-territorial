import type { DatasetType, EtlLoad, EtlUploadOutcome, EtlValidationResult } from "../../domain/etl-load"

export interface EtlRepository {
  listLoads(): Promise<EtlLoad[]>
  findLoad(id: string): Promise<EtlLoad | null>
  listDatasetTypes(): Promise<DatasetType[]>
  registerLoad(input: { fileName: string; datasetType: string; content: Blob }): Promise<EtlUploadOutcome>
  getValidationLog(load: EtlLoad): Promise<EtlValidationResult[]>
}

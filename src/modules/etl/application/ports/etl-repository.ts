import type { DatasetType, EtlLoad, EtlValidationResult } from "../../domain/etl-load"

export interface EtlRepository {
  listLoads(): Promise<EtlLoad[]>
  findLoad(id: string): Promise<EtlLoad | null>
  listDatasetTypes(): Promise<DatasetType[]>
  registerLoad(input: { fileName: string; datasetType: string }): Promise<EtlLoad>
  getValidationLog(load: EtlLoad): Promise<EtlValidationResult[]>
}

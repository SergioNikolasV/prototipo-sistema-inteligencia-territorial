import "server-only"
import type { ApiClient } from "@/shared/infrastructure/api-client"
import type { EtlRepository } from "../application/ports/etl.repository"
import type { EtlLoad, EtlStatus, EtlValidationResult } from "../domain/etl-load"
import { DATASET_TYPES } from "./data/etl.data"

const UPLOAD_TIMEOUT_MS = 5 * 60_000
const SAMPLE_ROWS = 5

const DATASET_CODES: Record<string, string> = {
  population: "POBLACION_VICTIMA",
  offer: "OFERTA_INSTITUCIONAL",
}

type ApiLoad = {
  id: number
  file_name: string
  created_at: string
  status: "EXITOSO" | "AJUSTADO" | "FALLA"
  rows_read: number
  rows_accepted: number
  rows_rejected: number
  divipola_percentage: number
}

export type ApiIssue = { row: number | null; column: string | null; rule: string; severity: "RECHAZO" | "AJUSTE" }

const STATUSES: Record<ApiLoad["status"], EtlStatus> = { EXITOSO: "Exitoso", AJUSTADO: "Ajustado", FALLA: "Falla" }

const toId = (id: number) => `ETL-${String(id).padStart(4, "0")}`
const fromId = (id: string) => Number(/^ETL-(\d+)$/.exec(id)?.[1] ?? Number.NaN)

export const toLoad = (load: ApiLoad): EtlLoad => ({
  id: toId(load.id),
  file: load.file_name,
  date: load.created_at,
  accepted: load.rows_accepted,
  rejected: load.rows_rejected,
  divipolaPercentage: load.rows_read > 0 ? load.divipola_percentage : null,
  status: STATUSES[load.status],
})

/** Agrupa las excepciones por regla y columna. */
export function groupIssues(issues: ApiIssue[]): EtlValidationResult[] {
  const groups = new Map<string, EtlValidationResult>()
  for (const issue of issues) {
    const key = `${issue.severity}|${issue.rule}|${issue.column}`
    const group: EtlValidationResult = groups.get(key) ?? {
      rule: issue.rule,
      column: issue.column,
      records: 0,
      sampleRows: [],
      severity: issue.severity === "AJUSTE" ? "adjustment" : "rejection",
    }
    group.records += 1
    if (issue.row !== null && group.sampleRows.length < SAMPLE_ROWS) group.sampleRows.push(issue.row)
    groups.set(key, group)
  }
  return [...groups.values()]
}

export class HttpEtlRepository implements EtlRepository {
  constructor(private readonly request: ApiClient) {}

  async listLoads(limit = 20) {
    return (await this.request<ApiLoad[]>(`/etl/loads?limit=${limit}`)).map(toLoad)
  }

  async findLoad(id: string) {
    return (await this.listLoads(100)).find((load) => load.id === id) ?? null
  }

  async listDatasetTypes() {
    return DATASET_TYPES
  }

  async registerLoad({ fileName, datasetType, content }: { fileName: string; datasetType: string; content: Blob }) {
    const body = new FormData()
    body.set("dataset", DATASET_CODES[datasetType])
    body.set("file", content, fileName)
    const summary = await this.request<{ load: ApiLoad; missing_columns: string[]; unexpected_columns: string[] }>(
      "/etl/loads",
      { method: "POST", body, signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS) },
    )
    return {
      load: toLoad(summary.load),
      missingColumns: summary.missing_columns,
      unexpectedColumns: summary.unexpected_columns,
    }
  }

  async getValidationLog(load: EtlLoad) {
    return groupIssues(await this.request<ApiIssue[]>(`/etl/loads/${fromId(load.id)}/exceptions`))
  }
}

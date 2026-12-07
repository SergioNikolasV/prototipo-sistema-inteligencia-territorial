export type DataSourceKind = "population" | "programs" | "divipola"

export type DataSource = {
  name: string
  detail: string
  refreshed: string
  validity: number
  records: string
  kind: DataSourceKind
}

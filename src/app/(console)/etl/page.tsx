import { etl } from "@/infrastructure/composition/server"
import { requireActor } from "@/modules/identity/presentation/require-actor"
import { EtlView } from "@/presentation/features/etl/EtlView"

export default async function EtlPage() {
  await requireActor()
  const [loads, datasetTypes] = await Promise.all([etl.listLoads(), etl.listDatasetTypes()])
  return <EtlView initialLoads={loads} datasetTypes={datasetTypes} />
}

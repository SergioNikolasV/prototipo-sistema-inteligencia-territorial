import { redirect } from "next/navigation"
import { getEtlWorkspace, isDemoData } from "@/modules/etl/composition"
import { EtlDashboard } from "@/modules/etl/presentation/components/etl-dashboard"
import { requireActor } from "@/modules/identity/presentation/require-actor"

export default async function EtlPage() {
  const result = await getEtlWorkspace(await requireActor())
  if (!result.ok) {
    if (result.error === "forbidden") redirect("/mapa")
    throw new Error(result.error)
  }
  return <EtlDashboard {...result.value} isDemo={isDemoData} />
}

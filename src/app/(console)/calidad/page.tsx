import { requireActor } from "@/modules/identity/presentation/require-actor"
import { getQualityDashboard, isDemoData } from "@/modules/quality/composition"
import { QualityDashboard } from "@/modules/quality/presentation/components/quality-dashboard"

export default async function QualityPage() {
  const result = await getQualityDashboard(await requireActor())
  if (!result.ok) throw new Error(result.error)
  return <QualityDashboard data={result.value} isDemo={isDemoData} />
}

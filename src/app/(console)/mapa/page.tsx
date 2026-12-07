import { requireActor } from "@/modules/identity/presentation/require-actor"
import { getMapDashboard, isDemoData } from "@/modules/territory/composition"
import { MapView } from "@/modules/territory/presentation/components/map-view"
import { parseFilterParams } from "@/modules/territory/presentation/view-models/filter-params.view-model"

type MapPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function MapPage({ searchParams }: MapPageProps) {
  const requested = parseFilterParams(await searchParams)
  const result = await getMapDashboard(await requireActor(), requested)
  if (!result.ok) throw new Error(result.error)
  return <MapView {...result.value} isApplied={Object.keys(requested).length > 0} isDemo={isDemoData} />
}

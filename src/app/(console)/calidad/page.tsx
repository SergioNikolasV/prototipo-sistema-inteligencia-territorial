import { quality } from "@/infrastructure/composition/server"
import { requireActor } from "@/modules/identity/presentation/require-actor"
import { QualityView } from "@/presentation/features/quality/QualityView"

export default async function QualityPage() {
  await requireActor()
  const [sources, overview, dimensions] = await Promise.all([quality.listSources(), quality.getOverview(), quality.getDimensions()])
  return <QualityView sources={sources} overview={overview} dimensions={dimensions} />
}

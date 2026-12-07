import { notFound } from "next/navigation"
import { requireActor } from "@/modules/identity/presentation/require-actor"
import { getMunicipalityProfile, isDemoData } from "@/modules/territory/composition"
import { MunicipalityProfileView } from "@/modules/territory/presentation/components/municipality-profile"
import { parseFilterParams } from "@/modules/territory/presentation/view-models/filter-params.view-model"

type ProfilePageProps = {
  params: Promise<{ codigo: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function MunicipalityPage({ params, searchParams }: ProfilePageProps) {
  const { codigo } = await params
  const { year } = parseFilterParams(await searchParams)
  const result = await getMunicipalityProfile(await requireActor(), codigo, year)
  if (!result.ok) {
    if (result.error === "not-found") notFound()
    throw new Error(result.error)
  }
  return <MunicipalityProfileView profile={result.value} isDemo={isDemoData} />
}

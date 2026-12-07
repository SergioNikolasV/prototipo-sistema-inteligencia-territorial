import type { ReactNode } from "react"
import { signOutAction } from "@/modules/identity/presentation/actions/session.actions"
import { requireActor } from "@/modules/identity/presentation/require-actor"
import { getWorkspaceCatalog } from "@/modules/territory/composition"
import { FiltersPanel } from "@/modules/territory/presentation/components/FiltersPanel"
import { MunicipalitySearch } from "@/modules/territory/presentation/components/MunicipalitySearch"
import { TerritoryWorkspace } from "@/modules/territory/presentation/components/TerritoryWorkspace"
import { ConsoleShell } from "@/shared/ui/shell/ConsoleShell"

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const actor = await requireActor()
  const result = await getWorkspaceCatalog(actor)
  if (!result.ok) throw new Error(result.error)
  return (
    <TerritoryWorkspace {...result.value}>
      <ConsoleShell user={actor} signOutAction={signOutAction} search={<MunicipalitySearch />} filters={<FiltersPanel />}>
        {children}
      </ConsoleShell>
    </TerritoryWorkspace>
  )
}

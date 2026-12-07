import type { ReactNode } from "react"
import { canViewLoads } from "@/modules/identity"
import { signOutAction } from "@/modules/identity/presentation/actions/session.action"
import { requireActor } from "@/modules/identity/presentation/require-actor"
import { getWorkspaceCatalog } from "@/modules/territory/composition"
import { FiltersPanel } from "@/modules/territory/presentation/components/filters-panel"
import { MunicipalitySearch } from "@/modules/territory/presentation/components/municipality-search"
import { TerritoryWorkspace } from "@/modules/territory/presentation/components/territory-workspace"
import { ConsoleShell } from "@/shared/ui/shell/console-shell"

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const actor = await requireActor()
  const result = await getWorkspaceCatalog(actor)
  if (!result.ok) throw new Error(result.error)
  return (
    <TerritoryWorkspace {...result.value}>
      <ConsoleShell
        user={actor}
        signOutAction={signOutAction}
        search={<MunicipalitySearch />}
        filters={<FiltersPanel />}
        hiddenRoutes={canViewLoads(actor.role) ? [] : ["/etl"]}
      >
        {children}
      </ConsoleShell>
    </TerritoryWorkspace>
  )
}

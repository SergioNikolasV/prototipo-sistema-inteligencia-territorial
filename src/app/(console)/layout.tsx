import type { ReactNode } from "react"
import { catalogs, territory } from "@/infrastructure/composition/server"
import { signOutAction } from "@/modules/identity/presentation/actions/session.actions"
import { requireActor } from "@/modules/identity/presentation/require-actor"
import { ConsoleShell } from "@/presentation/shell/ConsoleShell"

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const actor = await requireActor()
  const [places, filterCatalogs] = await Promise.all([territory.listMunicipalities(), catalogs.getFilterCatalogs()])
  return (
    <ConsoleShell actor={actor} signOutAction={signOutAction} places={places} catalogs={filterCatalogs}>
      {children}
    </ConsoleShell>
  )
}

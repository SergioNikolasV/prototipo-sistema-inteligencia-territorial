"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight } from "lucide-react"
import { AccessibilityBar } from "./accessibility-bar"
import { GovFooter } from "./gov-footer"
import { GovTopBar } from "./gov-top-bar"
import { Sidebar } from "./sidebar"
import { TopBar } from "./top-bar"

const ROUTE_LABELS: Record<string, string> = {
  "/mapa": "Visor GIS",
  "/etl": "Carga y homologación ETL",
  "/calidad": "Calidad de datos",
}

type ConsoleShellProps = {
  user: { displayName: string; role: string }
  signOutAction: () => Promise<void>
  /** Piezas que aporta el módulo de territorio. */
  search: ReactNode
  filters: ReactNode
  /** Módulos que el perfil actual no puede abrir. */
  hiddenRoutes?: string[]
  children: ReactNode
}

export function ConsoleShell({ user, signOutAction, search, filters, hiddenRoutes = [], children }: ConsoleShellProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const currentSection = pathname.startsWith("/mapa/municipio/")
    ? "Ficha municipal"
    : (ROUTE_LABELS[pathname] ?? "Consola territorial")

  return (
    <>
      <a href="#contenido-principal" className="gov-skip-link">
        Saltar al contenido principal
      </a>
      <main className="app-shell">
        <GovTopBar />
        <TopBar
          user={user}
          search={search}
          signOutAction={signOutAction}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <AccessibilityBar />
        <div className="app-frame">
          <Sidebar filters={filters} hiddenRoutes={hiddenRoutes} mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
          <section id="contenido-principal" className="main-content" aria-label="Contenido principal">
            <div className="main-inner">
              <nav className="gov-breadcrumb" aria-label="Miga de pan">
                <ol>
                  <li>
                    <Link href="/mapa">Inicio</Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight size={14} />
                  </li>
                  <li aria-current="page">{currentSection}</li>
                </ol>
              </nav>
              {children}
            </div>
            <GovFooter />
          </section>
        </div>
      </main>
    </>
  )
}
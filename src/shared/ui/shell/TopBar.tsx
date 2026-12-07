"use client"

import type { ReactNode } from "react"
import { Brand } from "@/shared/ui/Brand"
import {
  GovAngleDownIcon,
  GovBellIcon,
  GovMenuIcon,
  GovSignOutIcon,
} from "@/shared/ui/govco-icons"

type TopBarProps = {
  user: { displayName: string; role: string }
  search: ReactNode
  signOutAction: () => Promise<void>
  onOpenMobileMenu?: () => void
}

export function TopBar({ user, search, signOutAction, onOpenMobileMenu }: TopBarProps) {
  const initials = user.displayName.split(" ").map((part) => part[0]).join("").slice(0, 2)

  return (
    <header className="topbar">
      {onOpenMobileMenu && (
        <button
          type="button"
          className="mobile-menu-button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú de navegación"
        >
          <GovMenuIcon size={18} />
        </button>
      )}
      <a href="#inicio" className="topbar-brand" aria-label="Inicio Red Nacional de Información">
        <Brand compact />
      </a>
      {search}
      <div className="topbar-actions">
        <button className="icon-button notification-button" type="button" aria-label="Notificaciones">
          <GovBellIcon size={18} />
          <span />
        </button>
        <div className="topbar-divider" />
        <div className="user-profile">
          <div className="user-avatar">{initials}</div>
          <div className="user-copy">
            <strong>{user.displayName}</strong>
            <span>{user.role}</span>
          </div>
          <GovAngleDownIcon size={15} className="profile-chevron" />
        </div>
        <form action={signOutAction}>
          <button className="logout-button" type="submit">
            <GovSignOutIcon size={16} />
            <span>Cerrar sesión</span>
          </button>
        </form>
      </div>
    </header>
  )
}
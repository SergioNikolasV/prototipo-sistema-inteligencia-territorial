import type { ReactNode } from "react"

type StatusScreenProps = {
  title: string
  description: string
  children?: ReactNode
}

/** Pantalla genérica para estados sin contenido: error o recurso inexistente. */
export function StatusScreen({ title, description, children }: StatusScreenProps) {
  return (
    <div className="status-screen">
      <h1>{title}</h1>
      <p>{description}</p>
      {children && <div className="status-actions">{children}</div>}
    </div>
  )
}

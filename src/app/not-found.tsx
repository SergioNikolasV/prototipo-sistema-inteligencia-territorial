import Link from "next/link"
import { StatusScreen } from "@/shared/ui/status-screen"

export default function NotFound() {
  return (
    <main>
      <StatusScreen title="Página no encontrada" description="La dirección que abriste no existe o cambió de lugar.">
        <Link className="primary-button" href="/mapa">
          Ir al visor territorial
        </Link>
      </StatusScreen>
    </main>
  )
}

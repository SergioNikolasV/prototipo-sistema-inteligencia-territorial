"use client"

import "@/styles/globals.css"
import { ErrorState } from "@/shared/ui/error-state"

/** Reemplaza al layout raíz cuando este falla: por eso define su propio documento. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es">
      <body className="antialiased">
        <title>Error · RNI Inteligencia Territorial</title>
        <main>
          <ErrorState error={error} retry={retry} />
        </main>
      </body>
    </html>
  )
}

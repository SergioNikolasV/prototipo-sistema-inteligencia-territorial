"use client"

import { ErrorState } from "@/shared/ui/error-state"

/** Conserva la navegación de la consola cuando falla una vista. */
export default function ConsoleError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorState error={error} retry={retry} />
}

"use client"

import { ErrorState } from "@/shared/ui/ErrorState"

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main>
      <ErrorState error={error} retry={retry} />
    </main>
  )
}

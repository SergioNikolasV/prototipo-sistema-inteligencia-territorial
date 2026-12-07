import { describe, expect, it } from "vitest"
import type { SessionStore } from "../ports/session-store"
import { endSession } from "./commands/end-session.use-case"
import { startDemoSession } from "./commands/start-demo-session.use-case"
import { getCurrentActor } from "./queries/get-current-actor.use-case"
import { listDemoProfiles } from "./queries/list-demo-profiles.use-case"

function memoryStore(initial: string | null = null): SessionStore {
  let value = initial
  return {
    read: async () => value,
    write: async (next) => void (value = next),
    clear: async () => void (value = null),
  }
}

describe("sesión de demostración", () => {
  it("sin sesión no hay actor", async () => {
    expect(await getCurrentActor(memoryStore())()).toBeNull()
  })

  it("una cookie con un perfil inexistente no crea actor", async () => {
    expect(await getCurrentActor(memoryStore("Superusuario"))()).toBeNull()
  })

  it("abre la sesión con un perfil válido y la cierra", async () => {
    const store = memoryStore()
    const result = await startDemoSession(store)({ role: "Directivo" })
    expect(result).toMatchObject({ ok: true, value: { role: "Directivo" } })
    expect(await getCurrentActor(store)()).toMatchObject({ role: "Directivo" })

    await endSession(store)()
    expect(await getCurrentActor(store)()).toBeNull()
  })

  it.each([null, "", "directivo", 5, undefined])("rechaza el perfil %j sin escribir la sesión", async (role) => {
    const store = memoryStore()
    expect(await startDemoSession(store)({ role })).toEqual({ ok: false, error: "invalid-role" })
    expect(await store.read()).toBeNull()
  })

  it("ofrece los perfiles con uno por defecto incluido", () => {
    const { roles, defaultRole } = listDemoProfiles()
    expect(roles).toHaveLength(3)
    expect(roles).toContain(defaultRole)
  })
})

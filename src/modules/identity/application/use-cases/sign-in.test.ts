import { describe, expect, it, vi } from "vitest"
import { fail, ok } from "@/shared/kernel/result"
import type { AuthGateway } from "../ports/auth-gateway"
import type { SessionStore } from "../ports/session-store"
import { signIn } from "./commands/sign-in.use-case"
import { getAuthenticatedActor } from "./queries/get-authenticated-actor.use-case"

const actor = { role: "Administrador" as const, displayName: "Persona de prueba" }

function memoryStore(initial: string | null = null): SessionStore {
  let value = initial
  return { read: async () => value, write: async (next) => void (value = next), clear: async () => void (value = null) }
}

const gateway = () =>
  ({
    signIn: vi.fn(async (_email: string, password: string) =>
      password === "correcta" ? ok({ token: "token-1", actor }) : fail("invalid-credentials" as const),
    ),
    findActor: vi.fn(async (token: string) => (token === "token-1" ? actor : null)),
  }) satisfies AuthGateway

describe("ingreso con credenciales", () => {
  it("guarda solo el token", async () => {
    const store = memoryStore()
    expect(await signIn(store, gateway())({ email: "a@prueba.test", password: "correcta" })).toEqual(ok(actor))
    expect(await store.read()).toBe("token-1")
  })

  it("una contraseña errónea no abre sesión", async () => {
    const store = memoryStore()
    const result = await signIn(store, gateway())({ email: "a@prueba.test", password: "otra" })
    expect(result).toEqual(fail("invalid-credentials"))
    expect(await store.read()).toBeNull()
  })

  it.each([null, "", 5, "x".repeat(200)])("no consulta al proveedor con la contraseña %j", async (password) => {
    const auth = gateway()
    await signIn(memoryStore(), auth)({ email: "a@prueba.test", password })
    expect(auth.signIn).not.toHaveBeenCalled()
  })

  it("el actor sale de verificar el token, no de la cookie", async () => {
    expect(await getAuthenticatedActor(memoryStore("token-1"), gateway())()).toEqual(actor)
    expect(await getAuthenticatedActor(memoryStore("Administrador"), gateway())()).toBeNull()
    expect(await getAuthenticatedActor(memoryStore(), gateway())()).toBeNull()
  })
})

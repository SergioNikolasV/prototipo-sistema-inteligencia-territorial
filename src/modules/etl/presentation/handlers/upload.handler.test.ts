import { describe, expect, it, vi } from "vitest"
import { handleUpload } from "./upload.handler"

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("@/modules/identity", () => ({ getActor: vi.fn(async () => null) }))
vi.mock("../../composition", () => ({ processFile: vi.fn() }))

const upload = (origin: string) =>
  new Request("http://app.test/api/etl/loads", {
    method: "POST",
    headers: { origin, host: "app.test" },
    body: "x".repeat(1024),
  })

describe("handleUpload", () => {
  it("rechaza otro origen", async () => {
    expect((await handleUpload(upload("http://otro.test"))).status).toBe(403)
  })

  it("sin sesión responde 401 después de consumir el cuerpo", async () => {
    const request = upload("http://app.test")
    const response = await handleUpload(request)
    expect(response.status).toBe(401)
    expect(request.bodyUsed).toBe(true)
  })
})

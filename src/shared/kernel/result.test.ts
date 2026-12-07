import { describe, expect, it } from "vitest"
import { fail, ok } from "./result"

describe("Result", () => {
  it("distingue éxito de error esperado", () => {
    expect(ok(3)).toEqual({ ok: true, value: 3 })
    expect(fail("not-found")).toEqual({ ok: false, error: "not-found" })
  })
})

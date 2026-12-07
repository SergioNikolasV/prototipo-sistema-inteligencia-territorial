import { describe, expect, it } from "vitest"
import { normalizeCollection } from "./dane-features.mjs"

const properties = (raw: Record<string, unknown>) =>
  normalizeCollection({ features: [{ geometry: null, properties: raw }] }).features[0].properties

describe("normalización de las geometrías DANE", () => {
  it("rellena el código municipal a cinco dígitos", () => {
    expect(properties({ MPIO_CDPMP: 5001, DPTO_CCDGO: 5, MPIO_CNMBR: "MEDELLÍN" })).toEqual({ code: "05001", departmentCode: "05", name: "MEDELLÍN" })
  })

  it("compone el código de un polígono departamental", () => {
    expect(properties({ DPTO_CCDGO: "8", DPTO_CNMBR: "ATLÁNTICO" })).toEqual({ code: "08001", departmentCode: "08", name: "ATLÁNTICO" })
  })
})

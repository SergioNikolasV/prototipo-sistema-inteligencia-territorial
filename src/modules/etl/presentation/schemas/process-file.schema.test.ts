import { describe, expect, it } from "vitest"
import { parseProcessFileInput } from "./process-file.schema"

const input = { fileName: "datos.csv", size: 10, datasetType: "offer" }

describe("parseProcessFileInput", () => {
  it("acepta la forma esperada", () => {
    expect(parseProcessFileInput(input)).toEqual(input)
  })

  it("se queda con el nombre base y quita caracteres de control", () => {
    expect(parseProcessFileInput({ ...input, fileName: "C:\\ruta\\da\u0000tos.csv" })?.fileName).toBe("datos.csv")
    expect(parseProcessFileInput({ ...input, fileName: "../../datos.csv" })?.fileName).toBe("datos.csv")
  })

  it.each([
    null,
    "texto",
    {},
    { ...input, size: -1 },
    { ...input, size: 1.5 },
    { ...input, size: "10" },
    { ...input, fileName: "" },
    { ...input, fileName: "a".repeat(256) },
    { ...input, datasetType: 3 },
  ])("rechaza %#", (value) => {
    expect(parseProcessFileInput(value)).toBeNull()
  })
})

import { describe, expect, it } from "vitest"
import { MAX_ETL_FILE_BYTES, isAcceptedEtlFile, validateEtlFile } from "./etl-load"

describe("validateEtlFile", () => {
  it("acepta csv y xlsx sin importar mayúsculas", () => {
    expect(validateEtlFile({ name: "datos.csv", size: 10 })).toEqual({ valid: true })
    expect(validateEtlFile({ name: "DATOS.XLSX", size: 10 })).toEqual({ valid: true })
  })

  it.each(["datos.txt", "datos.csv.exe", "datos", "datos.xls"])("rechaza la extensión de %s", (name) => {
    expect(validateEtlFile({ name, size: 10 })).toEqual({ valid: false, reason: "invalid-extension" })
  })

  it("rechaza archivos vacíos", () => {
    expect(validateEtlFile({ name: "datos.csv", size: 0 })).toEqual({ valid: false, reason: "empty-file" })
  })

  it("acepta exactamente 50 MB y rechaza un byte más", () => {
    expect(MAX_ETL_FILE_BYTES).toBe(50 * 1024 * 1024)
    expect(validateEtlFile({ name: "a.csv", size: MAX_ETL_FILE_BYTES })).toEqual({ valid: true })
    expect(validateEtlFile({ name: "a.csv", size: MAX_ETL_FILE_BYTES + 1 })).toEqual({ valid: false, reason: "file-too-large" })
  })

  it("informa primero la extensión inválida", () => {
    expect(validateEtlFile({ name: "a.txt", size: MAX_ETL_FILE_BYTES + 1 })).toEqual({ valid: false, reason: "invalid-extension" })
    expect(isAcceptedEtlFile("a.txt")).toBe(false)
  })
})

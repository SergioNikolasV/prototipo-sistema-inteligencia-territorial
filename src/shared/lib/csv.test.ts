import { describe, expect, it } from "vitest"
import { toCsv, toCsvField } from "./csv"

describe("toCsvField", () => {
  it("entrecomilla los campos con coma (p. ej. el decimal «99,8%»)", () => {
    expect(toCsvField("99,8%")).toBe('"99,8%"')
  })

  it("duplica las comillas internas", () => {
    expect(toCsvField('dice "hola"')).toBe('"dice ""hola"""')
  })

  it("entrecomilla saltos de línea y espacios en los extremos", () => {
    expect(toCsvField("a\nb")).toBe('"a\nb"')
    expect(toCsvField(" a")).toBe('" a"')
  })

  it.each(["=SUM(A1:A9)", "+1+1", "-2+3", "@cmd", "\tx"])("neutraliza la fórmula %j", (text) => {
    expect(toCsvField(text).startsWith("'") || toCsvField(text).startsWith('"\'')).toBe(true)
  })

  it("no altera números, ni nulos, ni texto común", () => {
    expect(toCsvField(-5)).toBe("-5")
    expect(toCsvField(24680)).toBe("24680")
    expect(toCsvField(null)).toBe("")
    expect(toCsvField(undefined)).toBe("")
    expect(toCsvField("—")).toBe("—")
    expect(toCsvField("caracterizacion_region_andina.csv")).toBe("caracterizacion_region_andina.csv")
  })
})

describe("toCsv", () => {
  it("genera encabezado y filas con la misma cantidad de columnas", () => {
    const csv = toCsv(["ID", "Homologación"], [["ETL-1", "99,8%"], ["ETL-2", "—"]])
    expect(csv).toBe('ID,Homologación\nETL-1,"99,8%"\nETL-2,—')
    for (const line of csv.split("\n")) expect(line.match(/("[^"]*"|[^,]+)(,|$)/g)).toHaveLength(2)
  })
})

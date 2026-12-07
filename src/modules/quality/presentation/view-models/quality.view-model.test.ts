import { describe, expect, it } from "vitest"
import { toAuditFile } from "./quality.view-model"

describe("toAuditFile", () => {
  it("arma el nombre y las filas del CSV, escapando el decimal", () => {
    const file = toAuditFile({
      source: "Oferta de programas",
      measuredAt: "04 oct 2025",
      dimensions: [
        { id: "completeness", score: 92 },
        { id: "validity", score: 88.5 },
      ],
    })
    expect(file.fileName).toBe("auditoria-oferta-de-programas.csv")
    expect(file.content.split("\n")).toEqual([
      "Fuente,Dimensión,Resultado,Fecha de actualización",
      "Oferta de programas,Completitud,92%,04 oct 2025",
      'Oferta de programas,Validez sintáctica,"88,5%",04 oct 2025',
    ])
  })
})

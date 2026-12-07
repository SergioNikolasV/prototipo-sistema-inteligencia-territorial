import { describe, expect, it } from "vitest"
import type { MunicipalityDto } from "../../application/dto/territory.dto"
import { searchMunicipalities } from "./municipality-search.view-model"

const place = (code: string, name: string): MunicipalityDto => ({ code, name, department: "Demo" })
const places = [place("11001", "BOGOTÁ, D.C."), place("05001", "MEDELLÍN"), place("76001", "CALI"), place("76109", "BUENAVENTURA")]

describe("searchMunicipalities", () => {
  it("no busca con menos de 2 caracteres", () => {
    expect(searchMunicipalities(places, "b")).toEqual([])
    expect(searchMunicipalities(places, "  ")).toEqual([])
  })

  it("busca por nombre sin distinguir mayúsculas", () => {
    expect(searchMunicipalities(places, "cal").map((p) => p.code)).toEqual(["76001"])
  })

  it("busca por código DIVIPOLA", () => {
    expect(searchMunicipalities(places, "76").map((p) => p.code)).toEqual(["76001", "76109"])
  })

  it("devuelve como máximo 5 resultados", () => {
    const many = Array.from({ length: 20 }, (_, index) => place(`0500${index}`, `LUGAR ${index}`))
    expect(searchMunicipalities(many, "lugar")).toHaveLength(5)
  })
})

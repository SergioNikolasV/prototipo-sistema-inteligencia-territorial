/** Códigos DIVIPOLA (DANE): 2 dígitos de departamento + 3 de municipio. */
export type DivipolaCode = string

export const DEFAULT_MUNICIPALITY_CODE: DivipolaCode = "11001"

export function departmentOf(code: DivipolaCode): DivipolaCode {
  return code.slice(0, 2)
}

export const isDivipolaMunicipality = (code: string): boolean => /^\d{5}$/.test(code)

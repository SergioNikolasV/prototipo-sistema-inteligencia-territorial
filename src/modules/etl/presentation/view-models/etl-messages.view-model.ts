import type { EtlFileRejectionDto, EtlUploadOutcomeDto, EtlValidationDto } from "../../application/dto/etl.dto"

/** Los mensajes de error se redactan en presentación; el dominio solo expone códigos. */
export const REJECTION_MESSAGES: Record<EtlFileRejectionDto, (fileName: string) => string> = {
  "invalid-extension": (name) => `«${name}» no se puede cargar: solo se admiten archivos .csv o .xlsx.`,
  "empty-file": (name) => `«${name}» está vacío. Selecciona un archivo con datos.`,
  "file-too-large": (name) => `«${name}» supera el peso máximo de 50 MB. Divide el archivo e inténtalo de nuevo.`,
}

const RULE_MESSAGES: Record<string, string> = {
  ARCHIVO_ILEGIBLE: "El archivo está dañado o no es un CSV UTF-8 ni un XLSX",
  COLUMNA_FALTANTE: "Falta una columna obligatoria",
  DATOS_PERSONALES: "El archivo trae columnas con datos personales y se rechazó completo",
  COLUMNA_NO_PERMITIDA: "El archivo trae columnas fuera del contrato",
  COLUMNAS_DE_MAS: "La fila tiene más celdas que el encabezado",
  VALOR_VACIO: "Valor obligatorio vacío",
  ENTERO_INVALIDO: "Se esperaba un número entero sin separadores",
  ANIO_FUERA_DE_RANGO: "Año fuera del rango 2023–2025",
  FECHA_INVALIDA: "La fecha no está en formato AAAA-MM-DD",
  HECHO_DESCONOCIDO: "Hecho victimizante fuera del catálogo",
  PROGRAMA_DESCONOCIDO: "Programa fuera del catálogo",
  NECESIDAD_MAYOR_QUE_PERSONAS: "La necesidad supera las personas caracterizadas",
  EJECUTADO_MAYOR_QUE_ASIGNADO: "Lo ejecutado supera lo asignado",
  DIVIPOLA_DESCONOCIDO: "El código DIVIPOLA no existe",
  DIVIPOLA_NO_HOMOLOGADO: "No se pudo identificar el municipio por su nombre",
  CLAVE_DUPLICADA: "Fila repetida: mismo municipio, año, hecho y programa",
  CODIGO_COMPLETADO: "Código DIVIPOLA completado con el cero inicial",
  HOMOLOGADO_POR_NOMBRE: "Municipio identificado por su nombre",
}

export function describeValidation({ rule, column, sampleRows, records, severity }: EtlValidationDto): string {
  const text = RULE_MESSAGES[rule] ?? rule
  const where = column ? ` · columna ${column}` : ""
  const rows = sampleRows.length ? ` · filas ${sampleRows.join(", ")}${records > sampleRows.length ? "…" : ""}` : ""
  return `${severity === "adjustment" ? "Corregido: " : ""}${text}${where}${rows}`
}

/** Aviso tras una carga que no publicó ningún registro. */
export function describeFailure({ load, missingColumns, unexpectedColumns }: EtlUploadOutcomeDto): string {
  const details = [
    missingColumns.length ? `Faltan: ${missingColumns.join(", ")}.` : "",
    unexpectedColumns.length ? `No permitidas: ${unexpectedColumns.join(", ")}.` : "",
  ].filter(Boolean)
  return `«${load.file}» no publicó datos. ${details.join(" ") || "Revisa el log de la carga."}`
}

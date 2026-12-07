import type { EtlFileRejectionDto } from "../../application/dto/etl.dto"

/** Los mensajes de error se redactan en presentación; el dominio solo expone códigos. */
export const REJECTION_MESSAGES: Record<EtlFileRejectionDto, (fileName: string) => string> = {
  "invalid-extension": (name) => `«${name}» no se puede cargar: solo se admiten archivos .csv o .xlsx.`,
  "empty-file": (name) => `«${name}» está vacío. Selecciona un archivo con datos.`,
  "file-too-large": (name) => `«${name}» supera el peso máximo de 50 MB. Divide el archivo e inténtalo de nuevo.`,
}

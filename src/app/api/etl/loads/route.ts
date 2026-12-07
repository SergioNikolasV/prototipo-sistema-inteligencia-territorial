import { handleUpload } from "@/modules/etl/presentation/handlers/upload.handler"

/** Recibe el archivo por ruta propia: las Server Actions limitan el cuerpo a 1 MB. */
export const POST = handleUpload

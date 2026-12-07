import { validateEtlFile } from "../../../domain/etl-load"

/** La misma regla que aplica el servidor, para avisar antes de enviar. */
export const checkFile = (file: { name: string; size: number }) => validateEtlFile(file)

import { revalidatePath } from "next/cache"
import { getActor } from "@/modules/identity"
import type { ProcessFileError } from "../../application/use-cases/commands/process-file.use-case"
import { processFile } from "../../composition"
import { parseProcessFileInput } from "../schemas/process-file.schema"
import { describeFailure, REJECTION_MESSAGES } from "../view-models/etl-messages.view-model"

export type UploadResponse = { ok: true } | { ok: false; message: string }

/** Margen para los encabezados del formulario sobre los 50 MB del archivo. */
const MAX_BODY_BYTES = 51 * 1024 * 1024
const INVALID_INPUT = "La solicitud no es válida."

const reply = (status: number, body: UploadResponse) => Response.json(body, { status })
const failure = (status: number, message: string) => reply(status, { ok: false, message })

/** Las rutas no traen la comprobación de origen de las Server Actions: se hace aquí. */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin")
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host")
  return origin !== null && URL.canParse(origin) && new URL(origin).host === host
}

const ERRORS: Record<"unauthenticated" | "forbidden" | "unknown-dataset", [number, string]> = {
  unauthenticated: [401, "Tu sesión venció. Vuelve a iniciar sesión."],
  forbidden: [403, "Solo el perfil Administrador puede cargar archivos."],
  "unknown-dataset": [422, "Selecciona un tipo de dataset válido."],
}

/**
 * Lee y descarta el cuerpo sin guardarlo. Si se rechaza sin leerlo, el servidor corta la conexión
 * con archivos de varios MB y el navegador no llega a ver el motivo.
 */
async function discardBody(request: Request): Promise<void> {
  const reader = request.body?.getReader()
  if (!reader) return
  let read = 0
  while (read <= MAX_BODY_BYTES) {
    const chunk = await reader.read()
    if (chunk.done) return
    read += chunk.value.byteLength
  }
  await reader.cancel()
}

function errorReply(error: ProcessFileError, fileName: string) {
  if (error === "unauthenticated" || error === "forbidden" || error === "unknown-dataset") return failure(...ERRORS[error])
  return failure(422, REJECTION_MESSAGES[error](fileName))
}

export async function handleUpload(request: Request): Promise<Response> {
  if (!isSameOrigin(request)) return failure(403, "Solicitud no permitida.")
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return failure(413, "El archivo supera el peso máximo de 50 MB.")
  }

  // Se verifica la sesión antes de interpretar el archivo.
  const actor = await getActor()
  if (!actor) {
    await discardBody(request).catch(() => undefined)
    return errorReply("unauthenticated", "")
  }

  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File)) return failure(400, INVALID_INPUT)
  const input = parseProcessFileInput({ fileName: file.name, size: file.size, datasetType: form?.get("datasetType") })
  if (!input) return failure(400, INVALID_INPUT)

  try {
    const result = await processFile(actor, input, file)
    if (!result.ok) return errorReply(result.error, input.fileName)
    revalidatePath("/etl")
    if (result.value.load.status === "Falla") return reply(200, { ok: false, message: describeFailure(result.value) })
    return reply(200, { ok: true })
  } catch (error) {
    // Solo el mensaje técnico: nunca el contenido ni el nombre del archivo.
    console.error("Fallo al procesar una carga:", error instanceof Error ? error.message : "desconocido")
    return failure(502, "No se pudo procesar el archivo. Intenta de nuevo.")
  }
}

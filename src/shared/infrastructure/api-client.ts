import "server-only"
import { env } from "./env"

const TIMEOUT_MS = 30_000

/** Respuesta de error del backend. `code` es el código de negocio (`forbidden`, `not_found`…). */
export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(`La API respondió ${status} (${code})`)
    this.name = "ApiError"
  }
}

/** Cliente del backend. Solo existe en el servidor: el navegador nunca llama a la API ni ve el token. */
export function createApiClient(getToken: () => Promise<string | null>) {
  return async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers)
    const token = await getToken()
    if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`)

    const response = await fetch(`${env.apiUrl}/api/v1${path}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: init.signal ?? AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { detail?: unknown } | null
      throw new ApiError(response.status, typeof body?.detail === "string" ? body.detail : "unknown")
    }
    return (await response.json()) as T
  }
}

export type ApiClient = ReturnType<typeof createApiClient>

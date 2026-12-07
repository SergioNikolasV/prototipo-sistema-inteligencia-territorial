import "server-only"
/** Único punto de lectura de variables de entorno compartidas. Aquí no van secretos. */
export const env = {
  isProduction: process.env.NODE_ENV === "production",
  /** Dirección del backend. Sin ella, la aplicación usa datos de demostración. */
  apiUrl: process.env.API_URL?.trim().replace(/\/+$/, "") || null,
} as const

import "server-only"
/** Único punto de lectura de variables de entorno compartidas. Aquí no van secretos. */
export const env = {
  isProduction: process.env.NODE_ENV === "production",
} as const

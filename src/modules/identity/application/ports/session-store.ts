/** Almacén de la sesión del solicitante. El valor leído no es de fiar: lo valida el caso de uso. */
export interface SessionStore {
  read(): Promise<string | null>
  write(value: string): Promise<void>
  clear(): Promise<void>
}

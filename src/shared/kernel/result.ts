/** Resultado de un caso de uso: los errores esperados son valores, no excepciones (skill §11). */
export type Result<Value, ErrorCode extends string> =
  | { ok: true; value: Value }
  | { ok: false; error: ErrorCode }

export const ok = <Value>(value: Value): Result<Value, never> => ({ ok: true, value })

export const fail = <ErrorCode extends string>(error: ErrorCode): Result<never, ErrorCode> => ({ ok: false, error })

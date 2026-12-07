import type { SessionStore } from "../../ports/session-store"

export const endSession = (sessions: SessionStore) => (): Promise<void> => sessions.clear()

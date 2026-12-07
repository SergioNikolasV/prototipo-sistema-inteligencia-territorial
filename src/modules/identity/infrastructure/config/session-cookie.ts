import "server-only"
import { env } from "@/shared/infrastructure/env"
import { SESSION_IDLE_SECONDS } from "../../domain/session"

export const SESSION_COOKIE = "rni_demo_session"

export const sessionCookieOptions = () =>
  ({
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProduction,
    path: "/",
    maxAge: SESSION_IDLE_SECONDS,
  }) as const

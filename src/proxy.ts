import { NextResponse, type NextRequest } from "next/server"
import { SESSION_COOKIE, sessionCookieOptions } from "@/modules/identity/composition/session-cookie"

/**
 * Filtro optimista: solo mira si hay cookie. La verificación real ocurre en el servidor
 * (`requireActor` en layout y páginas); esto no es la barrera de autorización.
 */
export function proxy(request: NextRequest) {
  // Las Server Actions (POST) se verifican solas; renovar aquí desharía el cierre de sesión.
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next()

  const session = request.cookies.get(SESSION_COOKIE)
  if (!session) return NextResponse.redirect(new URL("/login", request.url))

  const response = NextResponse.next()
  response.cookies.set(SESSION_COOKIE, session.value, sessionCookieOptions())
  return response
}

export const config = {
  matcher: ["/mapa/:path*", "/etl/:path*", "/calidad/:path*"],
}

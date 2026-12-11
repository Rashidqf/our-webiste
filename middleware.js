import { NextResponse } from "next/server";

/**
 * HTTP Basic auth for the Social Publisher (UI + API).
 * Env: SOCIAL_ADMIN_USER, SOCIAL_ADMIN_PASSWORD
 * Works from the browser (login prompt) and curl (-u user:pass).
 */
export const config = {
  matcher: ["/internal/social/:path*", "/api/facebook/:path*"],
};

export function middleware(req) {
  const user = process.env.SOCIAL_ADMIN_USER;
  const pass = process.env.SOCIAL_ADMIN_PASSWORD;
  if (!user || !pass) {
    return new NextResponse("Social publisher disabled: SOCIAL_ADMIN_USER / SOCIAL_ADMIN_PASSWORD not set", { status: 503 });
  }

  const header = req.headers.get("authorization") || "";
  if (header.startsWith("Basic ")) {
    try {
      const [u, ...rest] = atob(header.slice(6)).split(":");
      if (u === user && rest.join(":") === pass) return NextResponse.next();
    } catch {
      /* fall through */
    }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Ryzonix Social Publisher"' },
  });
}

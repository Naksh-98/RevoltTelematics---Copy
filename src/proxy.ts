import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/api/session-cookie";

const PUBLIC_PATHS = new Set(["/login", "/forgot-password"]);

/**
 * Sends signed-out visitors to the sign-in page. This only checks that a session
 * cookie exists; the API client and the backend decide whether it is valid.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PATHS.has(pathname) || request.cookies.has(SESSION_COOKIE)) return;
  // Let writes reach the API client, which answers with a "sign in again" message.
  if (request.headers.has("next-action")) return;

  const login = new URL("/login", request.url);
  if (pathname !== "/") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: "/((?!_next/static|_next/image|images/|favicon.ico).*)",
};

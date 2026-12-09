import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { verifySession } from "@/app/lib/session";

/**
 * Edge gate for the admin area.
 *
 * The session cookie is an HMAC-signed payload verified here, so a cookie that
 * was tampered with or simply forged is rejected before any admin UI renders.
 */
export async function middleware(request: NextRequest) {
  const token = request.cookies.get("admin_token")?.value;
  const session = await verifySession(token);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard") && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};

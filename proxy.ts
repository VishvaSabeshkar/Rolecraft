import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";

// A quick first check that sends logged-out visitors to /login before a private page loads.
// It only reads the token. Each page still calls getCurrentUser(), which also checks the database.
export async function proxy(request: NextRequest) {
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (session) return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/dashboard/:path*", "/history/:path*", "/how-it-works", "/account/:path*"],
};

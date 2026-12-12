import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-token";

// Clears a session whose account no longer exists, then goes to login.
export function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/login/", request.url));
  res.cookies.delete(SESSION_COOKIE);
  return res;
}

import { NextResponse, type NextRequest } from "next/server";
const publicPaths = [
  "/login",
  "/forgot-password",
  "/access-denied",
  "/api/auth/session",
];
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (
    publicPaths.some((item) => path === item || path.startsWith(`${item}/`)) ||
    path.startsWith("/_next")
  )
    return NextResponse.next();
  const cookieName =
    process.env.SESSION_COOKIE_NAME ?? "zimphones_admin_session";
  if (!request.cookies.has(cookieName)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/((?!favicon.ico|robots.txt).*)"] };

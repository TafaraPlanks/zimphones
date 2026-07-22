import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  createAdminSessionCookie,
  revokeAdminSessions,
  verifyAdminSessionCookie,
} from "@zimphones/firebase-admin";
import { hasValidOrigin } from "@/lib/security";

export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request))
    return NextResponse.json(
      { message: "Invalid request origin." },
      { status: 403 },
    );
  try {
    const body = (await request.json()) as { idToken?: string };
    if (!body.idToken || body.idToken.length > 5000)
      return NextResponse.json(
        { message: "A valid ID token is required." },
        { status: 400 },
      );
    const { cookie, maxAgeMs } = await createAdminSessionCookie(body.idToken);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      process.env.SESSION_COOKIE_NAME ?? "zimphones_admin_session",
      cookie,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: Math.floor(maxAgeMs / 1000),
      },
    );
    return response;
  } catch (error) {
    const denied =
      error instanceof Error && error.message === "ADMIN_ROLE_REQUIRED";
    return NextResponse.json(
      { message: denied ? "Access denied." : "Authentication failed." },
      { status: denied ? 403 : 401 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!hasValidOrigin(request))
    return NextResponse.json(
      { message: "Invalid request origin." },
      { status: 403 },
    );
  const cookieStore = await cookies();
  const name = process.env.SESSION_COOKIE_NAME ?? "zimphones_admin_session";
  const value = cookieStore.get(name)?.value;
  const session = await verifyAdminSessionCookie(value);
  if (session) await revokeAdminSessions(session.uid).catch(() => undefined);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(name, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

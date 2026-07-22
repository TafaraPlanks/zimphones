import type { NextRequest } from "next/server";

export function hasValidOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return process.env.NODE_ENV !== "production";
  const allowed = process.env.ADMIN_URL ?? process.env.NEXT_PUBLIC_ADMIN_URL;
  if (!allowed) return process.env.NODE_ENV !== "production";
  try {
    return new URL(origin).origin === new URL(allowed).origin;
  } catch {
    return false;
  }
}

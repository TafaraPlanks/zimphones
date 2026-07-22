import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminSessionCookie } from "@zimphones/firebase-admin";
import type { AdminSession } from "@zimphones/types";

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const name = process.env.SESSION_COOKIE_NAME ?? "zimphones_admin_session";
  return verifyAdminSessionCookie(cookieStore.get(name)?.value);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/login?reason=session");
  return session;
}

export async function requireAdminApiSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

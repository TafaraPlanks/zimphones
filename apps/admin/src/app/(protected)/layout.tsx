import { AdminShell } from "@/components/admin-shell";
import { requireAdminSession } from "@/lib/session";
export const dynamic = "force-dynamic";
export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();
  return <AdminShell session={session}>{children}</AdminShell>;
}

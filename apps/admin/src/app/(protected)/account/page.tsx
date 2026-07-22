import { Card, CardContent } from "@zimphones/ui";
import { AccountActions } from "@/components/account-actions";
import { PageHeader } from "@/components/page-header";
import { requireAdminSession } from "@/lib/session";
export default async function Page() {
  const session = await requireAdminSession();
  return (
    <>
      <PageHeader
        title="Account"
        description="Firebase Authentication manages the administrator identity. Roles can only be changed from a privileged server environment."
      />
      <Card className="max-w-2xl">
        <CardContent className="p-6">
          <dl className="grid gap-5">
            <div>
              <dt className="text-sm text-neutral-500">Email</dt>
              <dd className="mt-1 font-semibold">
                {session.email ?? "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-neutral-500">Firebase UID</dt>
              <dd className="mt-1 font-mono text-sm break-all">
                {session.uid}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-neutral-500">Role</dt>
              <dd className="mt-1 font-semibold">Administrator</dd>
            </div>
          </dl>
          <div className="mt-7 border-t border-neutral-200 pt-6">
            <AccountActions email={session.email} />
          </div>
        </CardContent>
      </Card>
    </>
  );
}

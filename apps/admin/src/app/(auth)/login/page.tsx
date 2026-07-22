import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@zimphones/ui";
import { LoginForm } from "@/components/login-form";
import { getAdminSession } from "@/lib/session";
export default async function LoginPage() {
  if (await getAdminSession()) redirect("/");
  return (
    <div className="grid min-h-screen place-items-center bg-neutral-950 p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-7 sm:p-9">
          <p className="text-sm font-bold tracking-widest text-[var(--brand)] uppercase">
            Private administration
          </p>
          <h1 className="mt-3 text-3xl font-bold">ZimPhones Admin</h1>
          <p className="mt-3 text-sm leading-6 text-neutral-600">
            Sign in with an account that has the Firebase <code>admin</code>{" "}
            custom claim.
          </p>
          <div className="mt-7">
            <LoginForm />
          </div>
          <Link
            href="/forgot-password"
            className="mt-5 block text-center text-sm font-medium text-[var(--brand)] hover:underline"
          >
            Forgot password?
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

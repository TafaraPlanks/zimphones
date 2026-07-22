import Link from "next/link";
import { Card, CardContent } from "@zimphones/ui";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
export default function Page() {
  return (
    <div className="grid min-h-screen place-items-center bg-neutral-950 p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8">
          <h1 className="text-3xl font-bold">Reset password</h1>
          <p className="mt-3 text-sm leading-6 text-neutral-600">
            Firebase Authentication sends the reset email. Role claims remain
            controlled by the privileged administrator script.
          </p>
          <div className="mt-7">
            <ForgotPasswordForm />
          </div>
          <Link
            href="/login"
            className="mt-5 block text-center text-sm font-medium text-[var(--brand)]"
          >
            Back to login
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

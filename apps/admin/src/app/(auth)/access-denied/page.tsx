import Link from "next/link";
import { Button } from "@zimphones/ui";
export default function Page() {
  return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h1 className="text-4xl font-bold">Access denied</h1>
        <p className="mx-auto mt-4 max-w-lg text-neutral-600">
          This account does not have the required administrator custom claim.
          Ask the project owner to assign it using the secure create-admin
          script.
        </p>
        <Button asChild className="mt-7">
          <Link href="/login">Return to login</Link>
        </Button>
      </div>
    </div>
  );
}

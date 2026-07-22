import Link from "next/link";
import { Button } from "@zimphones/ui";
export default function NotFound() {
  return (
    <div className="container-admin py-24 text-center">
      <h1 className="text-4xl font-bold">Admin resource not found</h1>
      <p className="mt-4 text-neutral-600">
        The requested model, offer, order or page does not exist.
      </p>
      <Button asChild className="mt-7">
        <Link href="/">Return to dashboard</Link>
      </Button>
    </div>
  );
}

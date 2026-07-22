import Link from "next/link";
import { Button } from "@zimphones/ui";
export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="text-sm font-bold text-[var(--brand)]">404</p>
      <h1 className="mt-4 text-4xl font-bold">Page not found</h1>
      <p className="mx-auto mt-4 max-w-lg text-neutral-600">
        The page or phone model may have moved, been unpublished or no longer be
        available.
      </p>
      <Button asChild className="mt-7">
        <Link href="/shop">Browse active phones</Link>
      </Button>
    </div>
  );
}

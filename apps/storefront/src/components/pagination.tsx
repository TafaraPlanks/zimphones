import Link from "next/link";
import { Button } from "@zimphones/ui";

export function Pagination({
  page,
  totalPages,
  searchParams,
}: {
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;
  const href = (target: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value && key !== "page") params.set(key, value);
    });
    params.set("page", String(target));
    return `/shop?${params.toString()}`;
  };
  return (
    <nav
      className="mt-10 flex items-center justify-center gap-3"
      aria-label="Catalogue pagination"
    >
      <Button asChild variant="outline" aria-disabled={page <= 1}>
        <Link href={page > 1 ? href(page - 1) : href(1)}>Previous</Link>
      </Button>
      <span className="text-sm text-neutral-600">
        Page {page} of {totalPages}
      </span>
      <Button asChild variant="outline" aria-disabled={page >= totalPages}>
        <Link href={page < totalPages ? href(page + 1) : href(totalPages)}>
          Next
        </Link>
      </Button>
    </nav>
  );
}

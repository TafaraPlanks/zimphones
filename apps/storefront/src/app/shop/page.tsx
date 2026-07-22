import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import type { CatalogueFilters } from "@zimphones/types";
import { AVAILABILITIES, BRANDS, CONDITIONS } from "@zimphones/types";
import { Button } from "@zimphones/ui";
import Link from "next/link";
import { CatalogueFilters as Filters } from "@/components/catalogue-filters";
import { Pagination } from "@/components/pagination";
import { ProductCard } from "@/components/product-card";
import { getCachedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shop phones",
  description: "Shop active Apple iPhone and Samsung Galaxy S-series offers.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  const values = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  ) as Record<string, string | undefined>;
  const filters: CatalogueFilters = {
    search: values.search,
    brand: enumValue(values.brand, BRANDS),
    condition: enumValue(values.condition, CONDITIONS),
    availability: enumValue(values.availability, AVAILABILITIES),
    storage: values.storage?.trim() || undefined,
    minPriceCents: dollarsToCents(values.minPrice),
    maxPriceCents: dollarsToCents(values.maxPrice),
    sort: enumValue(values.sort, [
      "PRICE_ASC",
      "PRICE_DESC",
      "NEWEST",
      "BEST_CONDITION",
    ] as const),
    page: positiveInteger(values.page, 1),
    pageSize: 12,
  };
  const result = await getCachedCatalogue(filters);
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold tracking-widest text-[var(--brand)] uppercase">
          Catalogue
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Shop phones</h1>
        <p className="mt-4 leading-7 text-neutral-600">
          Filter active Apple iPhone and Samsung Galaxy S-series models. Prices
          and stock remain subject to final confirmation.
        </p>
      </div>
      <div className="mt-8">
        <Filters values={values} />
      </div>
      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-neutral-600">
          {result.total} model{result.total === 1 ? "" : "s"} found
        </p>
      </div>
      {result.items.length ? (
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {result.items.map((model, index) => (
            <ProductCard key={model.id} model={model} priority={index === 0} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-neutral-300 bg-white p-10 text-center">
          <SearchX className="mx-auto size-10 text-neutral-400" />
          <h2 className="mt-5 text-xl font-semibold">No matching phones</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-600">
            Try clearing one or more filters, or contact ZimPhones to ask about
            future availability.
          </p>
          <Button asChild className="mt-6">
            <Link href="/shop">Clear all filters</Link>
          </Button>
        </div>
      )}
      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        searchParams={values}
      />
    </div>
  );
}

function enumValue<T extends string>(
  value: string | undefined,
  allowed: readonly T[],
): T | undefined {
  return value && allowed.includes(value as T) ? (value as T) : undefined;
}
function positiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}
function dollarsToCents(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0
    ? Math.round(amount * 100)
    : undefined;
}

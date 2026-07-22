import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { getCachedCatalogue } from "@/lib/catalogue";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Apple iPhones",
  description: "Browse active Apple iPhone models from ZimPhones.",
};
export default async function ApplePage() {
  const result = await getCachedCatalogue({ brand: "APPLE", pageSize: 24 });
  return (
    <BrandPage
      title="Apple iPhones"
      description="Browse active iPhone models available in Zimbabwe or offered for ordering from China."
      models={result.items}
    />
  );
}
function BrandPage({
  title,
  description,
  models,
}: {
  title: string;
  description: string;
  models: Awaited<ReturnType<typeof getCachedCatalogue>>["items"];
}) {
  return (
    <div className="container-page py-12">
      <p className="text-sm font-semibold tracking-widest text-[var(--brand)] uppercase">
        Apple
      </p>
      <h1 className="mt-3 text-4xl font-bold">{title}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">{description}</p>
      {models.length ? (
        <div className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {models.map((model, index) => (
            <ProductCard key={model.id} model={model} priority={index === 0} />
          ))}
        </div>
      ) : (
        <p className="mt-10 rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-600">
          No active iPhone models yet.
        </p>
      )}
    </div>
  );
}

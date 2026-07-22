import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { getCachedCatalogue } from "@/lib/catalogue";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Samsung Galaxy S-series",
  description: "Browse active Samsung Galaxy S-series models from ZimPhones.",
};
export default async function SamsungPage() {
  const result = await getCachedCatalogue({ brand: "SAMSUNG", pageSize: 24 });
  return (
    <div className="container-page py-12">
      <p className="text-sm font-semibold tracking-widest text-[var(--brand)] uppercase">
        Samsung
      </p>
      <h1 className="mt-3 text-4xl font-bold">Samsung Galaxy S-series</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
        Browse active Galaxy S-series models available in Zimbabwe or offered
        for ordering from China.
      </p>
      {result.items.length ? (
        <div className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {result.items.map((model, index) => (
            <ProductCard key={model.id} model={model} priority={index === 0} />
          ))}
        </div>
      ) : (
        <p className="mt-10 rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-600">
          No active Samsung S-series models yet.
        </p>
      )}
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Box, Clock3, ShieldCheck } from "lucide-react";
import { Badge, Card, CardContent } from "@zimphones/ui";
import {
  availabilityLabels,
  brandLabels,
  conditionLabels,
  formatCurrency,
} from "@zimphones/utils";
import { OrderDialog } from "@/components/order-dialog";
import { getCachedProduct } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ image?: string }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCachedProduct(slug);
  if (!product) return { title: "Phone not found" };
  return {
    title: product.model.seoTitle || product.model.name,
    description: product.model.seoDescription,
    alternates: { canonical: `/phones/${slug}` },
    openGraph: {
      title: product.model.seoTitle || product.model.name,
      description: product.model.seoDescription,
      images: product.model.thumbnailUrl
        ? [{ url: product.model.thumbnailUrl, alt: product.model.imageAltText }]
        : [],
    },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const product = await getCachedProduct(slug);
  if (!product) notFound();
  const images = product.model.imageSet.length
    ? [...product.model.imageSet]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .slice(0, 3)
    : [
        {
          url: "/placeholders/phone-1.svg",
          width: 600,
          height: 600,
          alt: product.model.imageAltText,
          sortOrder: 0,
        },
      ];
  const imageIndex = Math.min(
    images.length - 1,
    Math.max(0, Number.parseInt(query.image ?? "0", 10) || 0),
  );
  const selected = images[imageIndex]!;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.model.name,
    image: images.map((image) => image.url),
    description: product.model.shortDescription,
    brand: { "@type": "Brand", name: brandLabels[product.model.brand] },
    offers: product.offers.map((offer) => ({
      "@type": "Offer",
      priceCurrency: "USD",
      price: (offer.priceCents / 100).toFixed(2),
      availability:
        offer.availability === "IN_STOCK"
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
      url: `${process.env.NEXT_PUBLIC_STOREFRONT_URL ?? "https://www.example.com"}/phones/${slug}`,
    })),
  };
  return (
    <div className="container-page py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <nav className="mb-7 text-sm text-neutral-500">
        <Link href="/shop" className="hover:text-neutral-900">
          Shop
        </Link>{" "}
        / {product.model.name}
      </nav>
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-neutral-200 bg-white">
            <Image
              src={selected.url}
              alt={selected.alt || product.model.imageAltText}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-8"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-3 gap-3">
              {images.map((image, index) => (
                <Link
                  key={`${image.url}-${index}`}
                  href={`/phones/${slug}?image=${index}`}
                  scroll={false}
                  className={`relative aspect-square overflow-hidden rounded-xl border bg-white focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none ${index === imageIndex ? "border-[var(--brand)]" : "border-neutral-200"}`}
                >
                  <Image
                    src={image.url}
                    alt={`${image.alt} thumbnail`}
                    fill
                    sizes="120px"
                    className="object-contain p-2"
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold tracking-widest text-[var(--brand)] uppercase">
            {brandLabels[product.model.brand]}
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            {product.model.name}
          </h1>
          <p className="mt-4 leading-7 text-neutral-600">
            {product.model.shortDescription}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {product.model.availableColors.map((color) => (
              <span
                key={color.name}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-2 text-sm"
              >
                <span
                  className="size-4 rounded-full border border-neutral-300"
                  style={{ background: color.hex ?? "#e5e5e5" }}
                  aria-hidden="true"
                />
                {color.name}
              </span>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            Catalogue images are for model and colour reference. Actual
            photographs and condition details for used devices will be provided
            on WhatsApp before payment confirmation.
          </div>
        </div>
      </div>
      <section className="mt-14">
        <h2 className="text-2xl font-bold">Available offers</h2>
        <p className="mt-2 text-neutral-600">
          Each card is a specific sellable configuration. Select the exact offer
          you want.
        </p>
        {product.offers.length ? (
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {product.offers.map((offer) => (
              <Card key={offer.id}>
                <CardContent className="p-6">
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant={
                        offer.availability === "IN_STOCK"
                          ? "success"
                          : "warning"
                      }
                    >
                      {availabilityLabels[offer.availability]}
                    </Badge>
                    <Badge variant="secondary">
                      {conditionLabels[offer.condition]}
                    </Badge>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                    <Info label="Storage" value={offer.storage} />
                    <Info label="Colour" value={offer.color} />
                    <Info
                      label="Full price"
                      value={formatCurrency(offer.priceCents)}
                      strong
                    />
                    <Info
                      label={`${offer.depositPercentage}% deposit`}
                      value={formatCurrency(offer.depositAmountCents)}
                      strong
                    />
                    <Info
                      label={`${100 - offer.depositPercentage}% balance`}
                      value={formatCurrency(offer.balanceAmountCents)}
                    />
                    <Info
                      label="Warranty"
                      value={`${offer.warrantyDays} days`}
                    />
                    {offer.availability === "ORDER_FROM_CHINA" && (
                      <Info
                        label="Estimated delivery"
                        value={`${offer.estimatedDeliveryMinDays}–${offer.estimatedDeliveryMaxDays} days`}
                      />
                    )}
                    {offer.availability === "IN_STOCK" && (
                      <Info
                        label="Stock status"
                        value={
                          (offer.stockQuantity ?? 0) > 0
                            ? "Available"
                            : "Unavailable"
                        }
                      />
                    )}
                  </div>
                  {offer.notes && (
                    <p className="mt-5 rounded-xl bg-neutral-50 p-3 text-sm leading-6 text-neutral-600">
                      {offer.notes}
                    </p>
                  )}
                  <div className="mt-6">
                    <OrderDialog offer={offer} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-600">
            There are no active offers for this model right now.
          </p>
        )}
      </section>
      <section className="mt-14 grid gap-5 md:grid-cols-3">
        <Trust
          icon={Box}
          title="Clear configuration"
          text="Storage, colour, condition and availability are stated per offer."
        />
        <Trust
          icon={Clock3}
          title="Delivery range"
          text="China-order offers show an estimated minimum and maximum delivery period."
        />
        <Trust
          icon={ShieldCheck}
          title="Confirm before payment"
          text="Used-device photographs and condition details are shared on WhatsApp."
        />
      </section>
      <section className="mt-14">
        <h2 className="text-2xl font-bold">Specifications</h2>
        <dl className="mt-5 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white px-5">
          {Object.entries(product.model.specifications).map(([key, value]) => (
            <div key={key} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr]">
              <dt className="font-medium text-neutral-700">{key}</dt>
              <dd className="text-neutral-600">{value}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-12 text-2xl font-bold">About this model</h2>
        <p className="mt-4 max-w-4xl leading-8 whitespace-pre-line text-neutral-600">
          {product.model.fullDescription}
        </p>
      </section>
    </div>
  );
}
function Info({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div>
      <p className="text-neutral-500">{label}</p>
      <p
        className={
          strong
            ? "mt-1 text-lg font-bold text-neutral-950"
            : "mt-1 font-semibold text-neutral-900"
        }
      >
        {value}
      </p>
    </div>
  );
}
function Trust({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Box;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <Icon className="size-6 text-[var(--brand)]" />
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-neutral-600">{text}</p>
    </div>
  );
}

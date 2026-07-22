import type { MetadataRoute } from "next";
import { listPublicPhoneModels } from "@zimphones/firebase-admin";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base =
    process.env.NEXT_PUBLIC_STOREFRONT_URL ?? "https://www.example.com";
  const paths = [
    "",
    "/shop",
    "/apple-iphones",
    "/samsung-s-series",
    "/how-ordering-works",
    "/warranty-returns",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
  ];
  let productEntries: MetadataRoute.Sitemap = [];
  try {
    const result = await listPublicPhoneModels({ pageSize: 24 });
    productEntries = result.items.map((model) => ({
      url: `${base}/phones/${model.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    }));
  } catch {
    productEntries = [];
  }
  return [
    ...paths.map((path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
      changeFrequency: path === "" ? ("daily" as const) : ("weekly" as const),
      priority: path === "" ? 1 : 0.7,
    })),
    ...productEntries,
  ];
}

import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base =
    process.env.NEXT_PUBLIC_STOREFRONT_URL ?? "https://www.example.com";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/order-confirmation"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}

import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "sonner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});
const siteUrl =
  process.env.NEXT_PUBLIC_STOREFRONT_URL ?? "https://www.example.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ZimPhones | Phones in Zimbabwe and from China",
    template: "%s | ZimPhones",
  },
  description:
    "Browse selected Apple iPhones and Samsung Galaxy S-series phones available in Zimbabwe or ordered from China.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "ZimPhones",
    title: "ZimPhones",
    description: "Phones in Zimbabwe and selected orders from China.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "ZimPhones",
    description: "Phones in Zimbabwe and selected orders from China.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={geist.variable}
      style={{
        ["--brand" as string]:
          process.env.NEXT_PUBLIC_BRAND_ACCENT ?? "#0f766e",
      }}
    >
      <body className="min-h-screen font-[var(--font-geist)] antialiased">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}

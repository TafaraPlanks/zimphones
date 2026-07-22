import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});
export const metadata: Metadata = {
  title: { default: "ZimPhones Admin", template: "%s | ZimPhones Admin" },
  robots: { index: false, follow: false },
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
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}

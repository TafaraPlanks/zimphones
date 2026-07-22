import Link from "next/link";
import { Menu, Smartphone } from "lucide-react";
import { Button } from "@zimphones/ui";

const links = [
  ["Shop", "/shop"],
  ["iPhones", "/apple-iphones"],
  ["Samsung", "/samsung-s-series"],
  ["How it works", "/how-ordering-works"],
  ["Contact", "/contact"],
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg font-bold tracking-tight focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-[var(--brand)] text-white">
            <Smartphone className="size-5" />
          </span>
          <span className="text-lg">ZimPhones</span>
        </Link>
        <nav
          className="hidden items-center gap-6 lg:flex"
          aria-label="Main navigation"
        >
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="text-sm font-medium text-neutral-600 hover:text-neutral-950"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild size="sm">
            <Link href="/shop">Browse phones</Link>
          </Button>
          <details className="relative lg:hidden">
            <summary
              className="grid size-11 cursor-pointer list-none place-items-center rounded-xl border border-neutral-300 bg-white"
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </summary>
            <nav
              className="absolute top-12 right-0 w-64 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl"
              aria-label="Mobile navigation"
            >
              {links.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-neutral-100"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

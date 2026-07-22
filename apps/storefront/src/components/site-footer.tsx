import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-950 text-neutral-300">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">ZimPhones</p>
          <p className="mt-3 max-w-sm text-sm leading-6">
            A practical way to buy in-stock phones in Zimbabwe or order selected
            models from China.
          </p>
        </div>
        <div>
          <p className="font-semibold text-white">Buying</p>
          <div className="mt-3 grid gap-2 text-sm">
            <Link href="/shop">Shop</Link>
            <Link href="/how-ordering-works">How ordering works</Link>
            <Link href="/warranty-returns">Warranty and returns</Link>
            <Link href="/faq">FAQs</Link>
          </div>
        </div>
        <div>
          <p className="font-semibold text-white">Legal and support</p>
          <div className="mt-3 grid gap-2 text-sm">
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms and conditions</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-neutral-800 py-5 text-center text-xs text-neutral-500">
        © {new Date().getFullYear()} ZimPhones. Prices and availability require
        confirmation.
      </div>
    </footer>
  );
}

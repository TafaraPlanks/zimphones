import Link from "next/link";
import {
  CheckCircle2,
  CircleDollarSign,
  ClipboardCheck,
  MessageCircle,
  PackageCheck,
  Search,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { Button, Card, CardContent } from "@zimphones/ui";
import { ProductCard } from "@/components/product-card";
import { getCachedCatalogue, getCachedFeaturedModels } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, inStock, fromChina] = await Promise.all([
    getCachedFeaturedModels(4),
    getCachedCatalogue({ availability: "IN_STOCK", pageSize: 4 }),
    getCachedCatalogue({ availability: "ORDER_FROM_CHINA", pageSize: 4 }),
  ]);
  return (
    <>
      <section className="overflow-hidden border-b border-neutral-200 bg-gradient-to-br from-white via-white to-[color-mix(in_srgb,var(--brand)_8%,white)]">
        <div className="container-page grid items-center gap-12 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700">
              <ShieldCheck className="size-4 text-[var(--brand)]" /> Clear
              prices. Confirmed condition. Human support.
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-balance text-neutral-950 sm:text-5xl lg:text-6xl">
              Buy phones in Zimbabwe, or order selected models from China.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600">
              Browse Apple iPhones and Samsung Galaxy S-series phones. Pay a 60%
              deposit after confirmation, then the remaining 40% on collection.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/apple-iphones">Browse iPhones</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/samsung-s-series">Browse Samsung</Link>
              </Button>
            </div>
          </div>
          <Card className="relative overflow-hidden border-neutral-300 bg-neutral-950 text-white">
            <CardContent className="p-7 sm:p-9">
              <Smartphone className="size-12 text-emerald-400" />
              <h2 className="mt-8 text-2xl font-semibold">Two ways to buy</h2>
              <div className="mt-6 space-y-5">
                <div className="flex gap-3">
                  <PackageCheck className="mt-0.5 size-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-semibold">In stock</p>
                    <p className="mt-1 text-sm leading-6 text-neutral-300">
                      Available in Zimbabwe, subject to final confirmation and
                      inspection details.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Truck className="mt-0.5 size-5 shrink-0 text-amber-300" />
                  <div>
                    <p className="font-semibold">Order from China</p>
                    <p className="mt-1 text-sm leading-6 text-neutral-300">
                      We confirm the offer and delivery estimate before you pay
                      the deposit.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
      <ProductSection
        title="Featured phones"
        description="A quick look at selected models."
        models={featured}
      />
      <ProductSection
        title="Available in Zimbabwe"
        description="Active in-stock offers, while quantities last."
        models={inStock.items}
        href="/shop?availability=IN_STOCK"
      />
      <ProductSection
        title="Order from China"
        description="Selected configurations with stated delivery ranges."
        models={fromChina.items}
        href="/shop?availability=ORDER_FROM_CHINA"
      />
      <section className="section-space bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow="Condition guide"
            title="Know what each condition means"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              [
                "Boxed",
                "A boxed device sold as new or sealed, subject to the exact offer notes.",
              ],
              [
                "99% Like New",
                "A carefully selected used device with very light signs of use.",
              ],
              [
                "90% Used",
                "A working used device that may show clearer cosmetic wear.",
              ],
            ].map(([title, text]) => (
              <Card key={title}>
                <CardContent className="p-6">
                  <CheckCircle2 className="size-6 text-[var(--brand)]" />
                  <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">
                    {text}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="section-space bg-neutral-950 text-white">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold tracking-widest text-emerald-400 uppercase">
              Payment arrangement
            </p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              60% after confirmation. 40% on collection.
            </h2>
            <p className="mt-5 max-w-xl leading-7 text-neutral-300">
              The exact deposit and balance are calculated from the offer price
              and shown before you submit an order. There is no online payment
              in this phase.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-neutral-700 bg-neutral-900 text-white">
              <CardContent className="p-6">
                <CircleDollarSign className="size-7 text-emerald-400" />
                <p className="mt-5 text-3xl font-bold">60%</p>
                <p className="mt-1 text-sm text-neutral-300">
                  Deposit after availability, condition and next steps are
                  confirmed.
                </p>
              </CardContent>
            </Card>
            <Card className="border-neutral-700 bg-neutral-900 text-white">
              <CardContent className="p-6">
                <PackageCheck className="size-7 text-amber-300" />
                <p className="mt-5 text-3xl font-bold">40%</p>
                <p className="mt-1 text-sm text-neutral-300">
                  Remaining balance paid when collecting the phone.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      <section className="section-space bg-white">
        <div className="container-page">
          <SectionHeading eyebrow="Simple process" title="How ordering works" />
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {[
              [
                Search,
                "1. Choose",
                "Browse a model and select an active offer.",
              ],
              [
                ClipboardCheck,
                "2. Submit",
                "Enter your details and review the full price breakdown.",
              ],
              [
                MessageCircle,
                "3. Confirm",
                "WhatsApp opens; tap Send so the team can confirm details.",
              ],
              [
                PackageCheck,
                "4. Collect",
                "Pay the agreed deposit, track progress and settle the balance on collection.",
              ],
            ].map(([Icon, title, text]) => {
              const StepIcon = Icon as typeof Search;
              return (
                <div
                  key={String(title)}
                  className="rounded-2xl border border-neutral-200 p-6"
                >
                  <StepIcon className="size-6 text-[var(--brand)]" />
                  <h3 className="mt-5 font-semibold">{String(title)}</h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">
                    {String(text)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section-space border-y border-neutral-200 bg-neutral-50">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Trust and inspection"
              title="Catalogue images are a reference, not a promise of the exact used unit"
            />
            <p className="mt-5 leading-7 text-neutral-600">
              Actual photographs and condition details for used devices are
              shared on WhatsApp before payment confirmation. Ask questions and
              review the information before paying.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/warranty-returns">Read warranty and returns</Link>
            </Button>
          </div>
          <div className="rounded-3xl bg-[var(--brand)] p-8 text-white">
            <MessageCircle className="size-9" />
            <h2 className="mt-8 text-2xl font-semibold">
              Prefer to ask first?
            </h2>
            <p className="mt-3 leading-7 text-white/85">
              Contact ZimPhones on WhatsApp for availability, actual device
              photos and ordering guidance.
            </p>
            <Button asChild variant="secondary" className="mt-6">
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="section-space bg-white">
        <div className="container-page">
          <SectionHeading eyebrow="Common questions" title="Before you order" />
          <div className="mt-8 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white px-6">
            {[
              [
                "Do I pay online?",
                "No. This phase creates the order and opens WhatsApp. Payment instructions are confirmed directly.",
              ],
              [
                "Are the catalogue photos the exact used phone?",
                "No. They show the model and colour. Actual used-device photos are shared before payment confirmation.",
              ],
              [
                "Can I order any phone?",
                "The current catalogue is limited to Apple iPhones and Samsung Galaxy S-series offers listed as active.",
              ],
              [
                "When do I pay the balance?",
                "The standard arrangement is 40% on collection, unless a confirmed written arrangement says otherwise.",
              ],
            ].map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="cursor-pointer list-none font-semibold">
                  {q}
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-600">
                  {a}
                </p>
              </details>
            ))}
          </div>
          <Button asChild variant="link" className="mt-5">
            <Link href="/faq">View all FAQs</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

function ProductSection({
  title,
  description,
  models,
  href = "/shop",
}: {
  title: string;
  description: string;
  models: Awaited<ReturnType<typeof getCachedFeaturedModels>>;
  href?: string;
}) {
  return (
    <section className="section-space border-b border-neutral-200 bg-neutral-50">
      <div className="container-page">
        <div className="flex items-end justify-between gap-5">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 text-neutral-600">{description}</p>
          </div>
          <Button asChild variant="link" className="hidden sm:inline-flex">
            <Link href={href}>View all</Link>
          </Button>
        </div>
        {models.length ? (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {models.map((model, index) => (
              <ProductCard
                key={model.id}
                model={model}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
            No active models in this section yet.
          </div>
        )}
      </div>
    </section>
  );
}
function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div>
      <p className="text-sm font-semibold tracking-widest text-[var(--brand)] uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}

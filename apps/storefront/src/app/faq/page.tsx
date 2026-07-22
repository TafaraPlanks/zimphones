import type { Metadata } from "next";
export const metadata: Metadata = { title: "Frequently asked questions" };
const faqs = [
  [
    "Which phones do you sell?",
    "This phase lists only Apple iPhones and Samsung Galaxy S-series phones.",
  ],
  [
    "What does In stock mean?",
    "It means the offer is recorded as available in Zimbabwe, subject to final quantity and condition confirmation.",
  ],
  [
    "What does Order from China mean?",
    "It means the phone is sourced after the order and deposit are confirmed. Each offer shows an estimated delivery range.",
  ],
  [
    "How much is the deposit?",
    "The standard arrangement is 60% of the final offer price. The remaining 40% is paid on collection.",
  ],
  [
    "Can I pay on the website?",
    "No. The website does not process online payments in this phase.",
  ],
  [
    "Are product images exact?",
    "Catalogue images show the model and colour only. Actual photographs and used-device condition details are shared on WhatsApp before payment confirmation.",
  ],
  ["Do I need an account?", "No customer account is required."],
  [
    "How do I know my order was recorded?",
    "The website generates a human-readable ZimPhones order reference before opening WhatsApp.",
  ],
  [
    "Can the website send WhatsApp automatically?",
    "No. It opens a prepared message, and you must review it and tap Send.",
  ],
  [
    "Can prices change?",
    "The server reads the current active offer price when the order is created. Availability and price still require final confirmation before payment.",
  ],
] as const;
export default function Page() {
  return (
    <div className="container-page max-w-4xl py-14">
      <h1 className="text-4xl font-bold">Frequently asked questions</h1>
      <p className="mt-4 text-lg leading-8 text-neutral-600">
        Clear answers about catalogue images, payments, orders and delivery.
      </p>
      <div className="mt-10 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white px-6">
        {faqs.map(([q, a]) => (
          <details key={q} className="py-5">
            <summary className="cursor-pointer list-none pr-8 text-lg font-semibold">
              {q}
            </summary>
            <p className="mt-3 leading-7 text-neutral-600">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

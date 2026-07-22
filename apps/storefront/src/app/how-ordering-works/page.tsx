import type { Metadata } from "next";
import {
  CheckCircle2,
  MessageCircle,
  PackageCheck,
  Search,
} from "lucide-react";
export const metadata: Metadata = { title: "How ordering works" };
export default function Page() {
  const steps = [
    [
      Search,
      "Choose an offer",
      "Browse a phone model, then choose a specific storage, colour, condition and availability offer.",
    ],
    [
      CheckCircle2,
      "Review and submit",
      "Check the total, 60% deposit, 40% balance and expected delivery range before entering your details.",
    ],
    [
      MessageCircle,
      "Send the WhatsApp message",
      "The site creates a reference and opens WhatsApp. Review the prepared message and tap Send.",
    ],
    [
      PackageCheck,
      "Confirm, pay and collect",
      "ZimPhones confirms the exact next steps. After the agreed deposit, the order is progressed and the balance is settled on collection.",
    ],
  ] as const;
  return (
    <InfoLayout
      eyebrow="Ordering"
      title="A clear four-step process"
      intro="Submitting the form creates an order record, but stock and payment instructions are only final after direct confirmation."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {steps.map(([Icon, title, text], index) => (
          <div
            key={title}
            className="rounded-2xl border border-neutral-200 bg-white p-6"
          >
            <span className="text-sm font-bold text-[var(--brand)]">
              STEP {index + 1}
            </span>
            <Icon className="mt-6 size-7 text-[var(--brand)]" />
            <h2 className="mt-4 text-xl font-semibold">{title}</h2>
            <p className="mt-2 leading-7 text-neutral-600">{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 rounded-2xl bg-neutral-950 p-7 text-white">
        <h2 className="text-xl font-semibold">Important payment note</h2>
        <p className="mt-3 leading-7 text-neutral-300">
          There is no online payment on this website. Do not pay until the
          order, condition details, actual used-device photographs where
          applicable, and payment instructions have been confirmed through the
          official ZimPhones WhatsApp conversation.
        </p>
      </div>
    </InfoLayout>
  );
}
function InfoLayout({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-14">
      <p className="text-sm font-semibold tracking-widest text-[var(--brand)] uppercase">
        {eyebrow}
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">{title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-neutral-600">
        {intro}
      </p>
      <div className="mt-10">{children}</div>
    </div>
  );
}

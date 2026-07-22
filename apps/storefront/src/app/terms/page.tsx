import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms and conditions" };
export default function Page() {
  return (
    <article className="container-page max-w-4xl py-14">
      <h1 className="text-4xl font-bold">Terms and conditions</h1>
      <div className="mt-8 space-y-8 leading-8 text-neutral-600">
        <Section title="Catalogue and availability">
          Catalogue listings are invitations to enquire or order, not guaranteed
          stock commitments. ZimPhones confirms price, availability and next
          steps after submission.
        </Section>
        <Section title="Images and used-device condition">
          Catalogue images are for model and colour reference. They do not
          represent the exact used unit. Review actual photographs and disclosed
          condition details before payment.
        </Section>
        <Section title="Payment">
          The standard arrangement is a 60% deposit and 40% balance on
          collection. Do not pay until the official ZimPhones conversation
          confirms the order and payment instructions. Existing orders keep
          their recorded price and deposit calculation unless both parties
          expressly agree to a change.
        </Section>
        <Section title="China orders">
          Estimated delivery ranges are estimates affected by sourcing,
          shipping, customs and other circumstances. ZimPhones will communicate
          material changes.
        </Section>
        <Section title="Customer responsibilities">
          Provide accurate contact details, review the order summary, protect
          your accounts and inspect the device as reasonably possible at
          collection.
        </Section>
        <Section title="Cancellations and refunds">
          Eligibility depends on order stage, sourcing commitments, condition,
          confirmed fault and applicable law. Contact ZimPhones promptly with
          the order reference.
        </Section>
        <Section title="Acceptable use">
          Do not submit fraudulent orders, abuse the website, attempt
          unauthorised access or interfere with service operation.
        </Section>
      </div>
    </article>
  );
}
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-2xl font-semibold text-neutral-950">{title}</h2>
      <p className="mt-3">{children}</p>
    </section>
  );
}

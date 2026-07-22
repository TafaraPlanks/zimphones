import type { Metadata } from "next";
export const metadata: Metadata = { title: "Warranty and returns" };
export default function Page() {
  return (
    <Article
      title="Warranty and returns"
      intro="The warranty period is shown on each active offer. The confirmed order summary and direct communication govern the exact coverage."
    >
      <Section title="Before payment">
        Review the model, storage, colour, condition, actual photographs for
        used devices, warranty days and collection or delivery expectations. Ask
        for clarification before paying.
      </Section>
      <Section title="Warranty coverage">
        Warranty normally relates to confirmed functional faults during the
        stated warranty period. It does not automatically cover accidental
        damage, liquid damage, misuse, unauthorised repairs, loss, theft,
        cosmetic wear already disclosed, or software/account locks caused after
        collection.
      </Section>
      <Section title="Inspection and collection">
        Customers should inspect the device at collection, confirm the agreed
        configuration and raise any immediately visible concern before leaving
        where practical.
      </Section>
      <Section title="Returns and remedies">
        Any return, repair, replacement or refund decision depends on the
        confirmed fault, warranty terms and inspection. Contact ZimPhones
        promptly, keep the device in its current state and provide the order
        reference.
      </Section>
      <Section title="China orders">
        Delivery ranges are estimates, not guaranteed dates. If an order cannot
        be fulfilled, ZimPhones will communicate the available remedy based on
        the confirmed transaction and circumstances.
      </Section>
    </Article>
  );
}
function Article({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <article className="container-page max-w-4xl py-14">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-5 text-lg leading-8 text-neutral-600">{intro}</p>
      <div className="mt-10 space-y-9">{children}</div>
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
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="mt-3 leading-8 text-neutral-600">{children}</p>
    </section>
  );
}

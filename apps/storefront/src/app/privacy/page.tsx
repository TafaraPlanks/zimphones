import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy policy" };
export default function Page() {
  return (
    <Legal title="Privacy policy">
      <p>
        ZimPhones collects the information needed to create and manage an order:
        your name, WhatsApp number, town or area, optional message, selected
        offer and order history.
      </p>
      <h2>How information is used</h2>
      <p>
        Information is used to confirm availability, communicate about the
        order, record deposits and balances, provide support, prevent abuse and
        maintain business records.
      </p>
      <h2>Technical and security information</h2>
      <p>
        The service may create a one-way keyed hash of an IP address for rate
        limiting and abuse prevention where legally and technically appropriate.
        Full phone numbers are not intentionally written to routine server logs.
      </p>
      <h2>Sharing</h2>
      <p>
        Information is not sold. It may be processed by necessary service
        providers such as Firebase and Google Cloud, and disclosed when required
        by law or needed to protect customers and the business.
      </p>
      <h2>Retention and access</h2>
      <p>
        Order records may be retained for operational, accounting, warranty,
        fraud-prevention and legal purposes. Contact ZimPhones to request access
        or correction, subject to applicable obligations.
      </p>
      <h2>WhatsApp</h2>
      <p>
        When you open WhatsApp, its own privacy terms apply. The website cannot
        silently send the prepared message.
      </p>
    </Legal>
  );
}
function Legal({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="container-page prose prose-neutral max-w-4xl py-14 [&_h1]:text-4xl [&_h1]:font-bold [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_p]:mt-4 [&_p]:leading-8 [&_p]:text-neutral-600">
      <h1>{title}</h1>
      {children}
    </article>
  );
}

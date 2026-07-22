import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { Button, Card, CardContent } from "@zimphones/ui";
import { getCachedBusinessSettings } from "@/lib/catalogue";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact" };
export default async function Page() {
  const settings = await getCachedBusinessSettings();
  const whatsapp = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`;
  return (
    <div className="container-page py-14">
      <h1 className="text-4xl font-bold">Contact ZimPhones</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-neutral-600">
        Ask about active offers, actual used-device photographs, condition
        details, warranty and collection arrangements.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <Card>
          <CardContent className="p-7">
            <MessageCircle className="size-8 text-[var(--brand)]" />
            <h2 className="mt-6 text-xl font-semibold">WhatsApp</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">
              Use the official business number. Never send money based only on
              an unverified message from another number.
            </p>
            <Button asChild className="mt-6">
              <a href={whatsapp} target="_blank" rel="noreferrer">
                Open WhatsApp
              </a>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-7">
            <Mail className="size-8 text-[var(--brand)]" />
            <h2 className="mt-6 text-xl font-semibold">Email</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">
              For general support or written enquiries.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <a href={`mailto:${settings.supportEmail}`}>
                {settings.supportEmail}
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@zimphones/ui";

interface SavedOrder {
  orderReference: string;
  whatsappUrl: string;
}

const subscribe = () => () => undefined;

function readSavedOrder(): string | null {
  return sessionStorage.getItem("zimphones:lastOrder");
}

export function OrderConfirmationClient({ reference }: { reference?: string }) {
  const rawSavedOrder = useSyncExternalStore(
    subscribe,
    readSavedOrder,
    () => null,
  );
  const saved = useMemo<SavedOrder | null>(() => {
    if (!rawSavedOrder) return null;
    try {
      return JSON.parse(rawSavedOrder) as SavedOrder;
    } catch {
      return null;
    }
  }, [rawSavedOrder]);

  const orderReference = reference ?? saved?.orderReference;
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <CheckCircle2 className="mx-auto size-14 text-emerald-600" />
        <h1 className="mt-6 text-3xl font-bold">Your order has been created</h1>
        {orderReference && (
          <p className="mt-4 text-lg">
            Reference: <strong>{orderReference}</strong>
          </p>
        )}
        <p className="mt-5 leading-7 text-neutral-600">
          WhatsApp should open with a prepared message. Review it and tap{" "}
          <strong>Send</strong> so ZimPhones can confirm availability, condition
          details and the next steps.
        </p>
        {saved?.whatsappUrl ? (
          <Button asChild size="lg" className="mt-7">
            <a href={saved.whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="size-5" /> Open WhatsApp again
            </a>
          </Button>
        ) : (
          <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            The WhatsApp fallback link is available only in the browser session
            that created the order. Use the Contact page and quote the reference
            above.
          </p>
        )}
        <div className="mt-8 flex justify-center gap-4">
          <Button asChild variant="outline">
            <Link href="/shop">Continue shopping</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/contact">Contact</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

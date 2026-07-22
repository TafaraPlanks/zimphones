"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, MessageCircle, Printer } from "lucide-react";
import { adminOrderUpdateSchema } from "@zimphones/schemas";
import type { Order } from "@zimphones/types";
import {
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Textarea,
} from "@zimphones/ui";

export function OrderActions({ order }: { order: Order }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      status: String(form.get("status")),
      depositStatus: String(form.get("depositStatus")),
      depositTransactionReference:
        String(form.get("depositTransactionReference") ?? "").trim() ||
        undefined,
      balanceStatus: String(form.get("balanceStatus")),
      balanceTransactionReference:
        String(form.get("balanceTransactionReference") ?? "").trim() ||
        undefined,
      internalAdminNotes: String(form.get("internalAdminNotes") ?? ""),
    };
    const parsed = adminOrderUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the update.");
      setSaving(false);
      return;
    }
    const response = await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data: parsed.data }),
    });
    const result = (await response.json()) as { message?: string };
    if (!response.ok) setError(result.message ?? "Could not update the order.");
    else router.refresh();
    setSaving(false);
  }
  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
  }
  const customerWhatsApp = `https://wa.me/${order.customerWhatsAppNormalized.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${order.customerName}, regarding your ZimPhones order ${order.orderReference}:`)}`;
  return (
    <div className="space-y-6">
      <Card className="no-print">
        <CardContent className="p-5">
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => void copy(order.whatsappMessageText)}
            >
              <Copy className="size-4" /> Copy order message
            </Button>
            <Button asChild variant="outline">
              <a href={customerWhatsApp} target="_blank" rel="noreferrer">
                <MessageCircle className="size-4" /> Open customer WhatsApp
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
            >
              <Printer className="size-4" /> Print summary
            </Button>
          </div>
        </CardContent>
      </Card>
      <form onSubmit={submit} className="no-print">
        <Card>
          <CardContent className="grid gap-5 p-6 md:grid-cols-2">
            <Field id="status" label="Order status">
              <select
                id="status"
                name="status"
                defaultValue={order.status}
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3"
              >
                {[
                  "NEW",
                  "CONTACTED",
                  "AWAITING_DEPOSIT",
                  "DEPOSIT_PAID",
                  "PURCHASED_IN_CHINA",
                  "IN_TRANSIT",
                  "READY_FOR_COLLECTION",
                  "COMPLETED",
                  "CANCELLED",
                ].map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="depositStatus" label="Deposit status">
              <select
                id="depositStatus"
                name="depositStatus"
                defaultValue={order.depositStatus}
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3"
              >
                {["NOT_PAID", "PENDING_VERIFICATION", "PAID", "REFUNDED"].map(
                  (status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ),
                )}
              </select>
            </Field>
            <Field
              id="depositTransactionReference"
              label="Deposit transaction reference"
            >
              <Input
                id="depositTransactionReference"
                name="depositTransactionReference"
                defaultValue={order.depositTransactionReference ?? ""}
              />
            </Field>
            <Field id="balanceStatus" label="Balance status">
              <select
                id="balanceStatus"
                name="balanceStatus"
                defaultValue={order.balanceStatus}
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3"
              >
                <option value="NOT_PAID">NOT PAID</option>
                <option value="PAID">PAID</option>
              </select>
            </Field>
            <Field
              id="balanceTransactionReference"
              label="Balance transaction reference"
            >
              <Input
                id="balanceTransactionReference"
                name="balanceTransactionReference"
                defaultValue={order.balanceTransactionReference ?? ""}
              />
            </Field>
            <div className="md:col-span-2">
              <Field
                id="internalAdminNotes"
                label="Internal administrator notes"
              >
                <Textarea
                  id="internalAdminNotes"
                  name="internalAdminNotes"
                  defaultValue={order.internalAdminNotes}
                  className="min-h-36"
                />
              </Field>
            </div>
            {error && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 md:col-span-2">
                {error}
              </p>
            )}
            <div className="md:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save order update"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

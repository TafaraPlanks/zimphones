"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { getAppCheckToken } from "@zimphones/firebase-client";
import { publicOrderInputSchema } from "@zimphones/schemas";
import type { Offer } from "@zimphones/types";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Textarea,
} from "@zimphones/ui";
import {
  availabilityLabels,
  conditionLabels,
  formatCurrency,
} from "@zimphones/utils";
import { firebaseClientConfig } from "@/lib/firebase-client-config";

interface OrderFormValues {
  offerId: string;
  fullName: string;
  whatsappNumber: string;
  townOrArea: string;
  message: string;
  acceptedTerms: boolean;
  honeypot: string;
  idempotencyToken: string;
}

export function OrderDialog({ offer }: { offer: Offer }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [idempotencyToken] = useState(() => crypto.randomUUID());
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues>({
    defaultValues: {
      offerId: offer.id,
      fullName: "",
      whatsappNumber: "",
      townOrArea: "",
      message: "",
      acceptedTerms: false,
      honeypot: "",
      idempotencyToken,
    },
  });

  async function submit(values: OrderFormValues) {
    setServerError(null);
    const parsed = publicOrderInputSchema.safeParse({
      ...values,
      idempotencyToken,
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && field in values)
          setError(field as keyof OrderFormValues, { message: issue.message });
      }
      return;
    }

    const popup = window.open("", "_blank");
    if (popup) {
      popup.opener = null;
      popup.document.write(
        "<p style='font-family:sans-serif;padding:24px'>Preparing your WhatsApp order…</p>",
      );
    }

    try {
      const appCheckToken = await getAppCheckToken(firebaseClientConfig);
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(appCheckToken ? { "x-firebase-appcheck": appCheckToken } : {}),
        },
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        orderReference?: string;
        whatsappUrl?: string;
        message?: string;
      };
      if (!response.ok || !result.orderReference || !result.whatsappUrl)
        throw new Error(result.message ?? "Unable to create the order.");

      sessionStorage.setItem(
        "zimphones:lastOrder",
        JSON.stringify({
          orderReference: result.orderReference,
          whatsappUrl: result.whatsappUrl,
        }),
      );
      if (popup) popup.location.href = result.whatsappUrl;
      setOpen(false);
      router.push(
        `/order-confirmation?ref=${encodeURIComponent(result.orderReference)}`,
      );
    } catch (error) {
      popup?.close();
      setServerError(
        error instanceof Error
          ? error.message
          : "Unable to create the order. Please try again.",
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">
          <MessageCircle className="size-4" /> Order this offer
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Order {offer.modelName}</DialogTitle>
          <DialogDescription>
            Review the offer, enter your details and submit. WhatsApp will open
            with a prepared message; you must tap Send.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-2xl bg-neutral-50 p-4 text-sm">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
            <Summary label="Phone" value={offer.modelName} />
            <Summary label="Storage" value={offer.storage} />
            <Summary label="Colour" value={offer.color} />
            <Summary
              label="Condition"
              value={conditionLabels[offer.condition]}
            />
            <Summary
              label="Availability"
              value={availabilityLabels[offer.availability]}
            />
            <Summary label="Total" value={formatCurrency(offer.priceCents)} />
            <Summary
              label={`${offer.depositPercentage}% deposit`}
              value={formatCurrency(offer.depositAmountCents)}
            />
            <Summary
              label={`${100 - offer.depositPercentage}% balance`}
              value={formatCurrency(offer.balanceAmountCents)}
            />
            {offer.availability === "ORDER_FROM_CHINA" && (
              <Summary
                label="Expected delivery"
                value={`${offer.estimatedDeliveryMinDays}–${offer.estimatedDeliveryMaxDays} days`}
              />
            )}
          </dl>
        </div>
        <form
          onSubmit={handleSubmit(submit)}
          className="mt-5 space-y-4"
          noValidate
        >
          <input type="hidden" {...register("offerId")} value={offer.id} />
          <input
            type="hidden"
            {...register("idempotencyToken")}
            value={idempotencyToken}
          />
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <Label htmlFor={`website-${offer.id}`}>Website</Label>
            <Input
              id={`website-${offer.id}`}
              tabIndex={-1}
              autoComplete="off"
              {...register("honeypot")}
            />
          </div>
          <Field
            id={`full-name-${offer.id}`}
            label="Full name"
            error={errors.fullName?.message}
          >
            <Input
              id={`full-name-${offer.id}`}
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              {...register("fullName")}
            />
          </Field>
          <Field
            id={`whatsapp-${offer.id}`}
            label="WhatsApp phone number"
            error={errors.whatsappNumber?.message}
          >
            <Input
              id={`whatsapp-${offer.id}`}
              inputMode="tel"
              autoComplete="tel"
              placeholder="0771234567"
              aria-invalid={Boolean(errors.whatsappNumber)}
              {...register("whatsappNumber")}
            />
          </Field>
          <Field
            id={`town-${offer.id}`}
            label="Zimbabwe town or area"
            error={errors.townOrArea?.message}
          >
            <Input
              id={`town-${offer.id}`}
              autoComplete="address-level2"
              placeholder="e.g. Harare, Chivhu, Bulawayo"
              aria-invalid={Boolean(errors.townOrArea)}
              {...register("townOrArea")}
            />
          </Field>
          <Field
            id={`message-${offer.id}`}
            label="Optional message"
            error={errors.message?.message}
          >
            <Textarea
              id={`message-${offer.id}`}
              placeholder="Any question or detail to mention"
              aria-invalid={Boolean(errors.message)}
              {...register("message")}
            />
          </Field>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 p-4 text-sm leading-6">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-[var(--brand)]"
              {...register("acceptedTerms")}
            />
            <span>
              I agree to the ordering process, 60% deposit arrangement, privacy
              policy and terms. I understand that submission does not guarantee
              stock until ZimPhones confirms it.
            </span>
          </label>
          {errors.acceptedTerms?.message && (
            <p className="text-sm text-red-600">
              {errors.acceptedTerms.message}
            </p>
          )}
          {serverError && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {serverError}
            </p>
          )}
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-900">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" /> Your order price
            is read again from the live catalogue on the server before the order
            is saved.
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting
              ? "Creating order…"
              : "Create order and open WhatsApp"}
          </Button>
          <p className="text-center text-xs text-neutral-500">
            After WhatsApp opens, review the message and tap Send. The website
            cannot send it silently.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-neutral-500">{label}</dt>
      <dd className="font-semibold text-neutral-950">{value}</dd>
    </div>
  );
}
function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

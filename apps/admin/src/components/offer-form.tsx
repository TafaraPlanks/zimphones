"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Trash2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { offerInputSchema } from "@zimphones/schemas";
import type {
  Availability,
  Offer,
  PhoneCondition,
  PhoneModel,
} from "@zimphones/types";
import {
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Textarea,
} from "@zimphones/ui";
import {
  calculateBalanceCents,
  calculateDepositCents,
  formatCurrency,
} from "@zimphones/utils";

interface Values {
  phoneModelId: string;
  storage: string;
  color: string;
  condition: PhoneCondition;
  availability: Availability;
  priceDollars: number;
  depositPercentage: number;
  stockQuantity: number | string;
  estimatedDeliveryMinDays: number | string;
  estimatedDeliveryMaxDays: number | string;
  warrantyDays: number;
  notes: string;
  active: boolean;
}

export function OfferForm({
  models,
  offer,
}: {
  models: PhoneModel[];
  offer?: Offer;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    control,
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Values>({
    defaultValues: {
      phoneModelId: offer?.phoneModelId ?? models[0]?.id ?? "",
      storage: offer?.storage ?? "",
      color: offer?.color ?? "",
      condition: offer?.condition ?? "BOXED",
      availability: offer?.availability ?? "IN_STOCK",
      priceDollars: offer ? offer.priceCents / 100 : 0,
      depositPercentage: offer?.depositPercentage ?? 60,
      stockQuantity: offer?.stockQuantity ?? "",
      estimatedDeliveryMinDays: offer?.estimatedDeliveryMinDays ?? "",
      estimatedDeliveryMaxDays: offer?.estimatedDeliveryMaxDays ?? "",
      warrantyDays: offer?.warrantyDays ?? 30,
      notes: offer?.notes ?? "",
      active: offer?.active ?? true,
    },
  });
  const availability = useWatch({ control, name: "availability" });
  const selectedModelId = useWatch({ control, name: "phoneModelId" });
  const selectedModel = models.find((model) => model.id === selectedModelId);
  const priceDollars = useWatch({ control, name: "priceDollars" });
  const depositPercentage = useWatch({ control, name: "depositPercentage" });
  const priceCents = Math.round((priceDollars || 0) * 100);
  const percentage = depositPercentage || 60;
  const deposit = useMemo(
    () => calculateDepositCents(Math.max(0, priceCents), percentage),
    [priceCents, percentage],
  );

  function buildPayload(values: Values) {
    return {
      phoneModelId: values.phoneModelId,
      storage: values.storage,
      color: values.color,
      condition: values.condition,
      availability: values.availability,
      priceCents: Math.round(Number(values.priceDollars) * 100),
      depositPercentage: Number(values.depositPercentage),
      ...(values.availability === "IN_STOCK"
        ? { stockQuantity: Number(values.stockQuantity) }
        : {
            estimatedDeliveryMinDays: Number(values.estimatedDeliveryMinDays),
            estimatedDeliveryMaxDays: Number(values.estimatedDeliveryMaxDays),
          }),
      warrantyDays: Number(values.warrantyDays),
      notes: values.notes,
      active: values.active,
    };
  }
  async function submit(values: Values, duplicate = false) {
    setError(null);
    const parsed = offerInputSchema.safeParse(buildPayload(values));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the offer details.");
      return;
    }
    const response = await fetch(
      duplicate || !offer ? "/api/offers" : `/api/offers/${offer.id}`,
      {
        method: duplicate || !offer ? "POST" : "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          data: duplicate ? { ...parsed.data, active: false } : parsed.data,
        }),
      },
    );
    const result = (await response.json()) as { id?: string; message?: string };
    if (!response.ok) {
      setError(result.message ?? "Could not save the offer.");
      return;
    }
    router.push(`/offers/${result.id ?? offer?.id}/edit`);
    router.refresh();
  }
  async function remove() {
    if (
      !offer ||
      !window.confirm(
        "Delete this unused offer, or deactivate it automatically if orders exist?",
      )
    )
      return;
    const response = await fetch(`/api/offers/${offer.id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const result = (await response.json()) as { message?: string };
      setError(result.message ?? "Could not remove the offer.");
      return;
    }
    router.push("/offers");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit((values) => submit(values))}
      className="space-y-6"
    >
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      <Card>
        <CardContent className="grid gap-5 p-6 md:grid-cols-2">
          <Field id="phoneModelId" label="Phone model">
            <select
              id="phoneModelId"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3"
              {...register("phoneModelId")}
              required
            >
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="storage" label="Storage">
            <Input
              id="storage"
              placeholder="e.g. 256GB"
              {...register("storage")}
            />
          </Field>
          <Field id="color" label="Colour">
            <Input
              id="color"
              list="model-colors"
              placeholder="Select or type a colour"
              {...register("color")}
            />
            <datalist id="model-colors">
              {selectedModel?.availableColors.map((color) => (
                <option key={color.name} value={color.name} />
              ))}
            </datalist>
          </Field>
          <Field id="condition" label="Condition">
            <select
              id="condition"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3"
              {...register("condition")}
            >
              <option value="BOXED">Boxed</option>
              <option value="LIKE_NEW_99">99% Like New</option>
              <option value="USED_90">90% Used</option>
            </select>
          </Field>
          <Field id="availability" label="Availability">
            <select
              id="availability"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3"
              {...register("availability")}
            >
              <option value="IN_STOCK">In stock</option>
              <option value="ORDER_FROM_CHINA">Order from China</option>
            </select>
          </Field>
          <Field id="priceDollars" label="Price (USD)">
            <Input
              id="priceDollars"
              type="number"
              min="1"
              step="0.01"
              {...register("priceDollars", { valueAsNumber: true })}
            />
          </Field>
          <Field id="depositPercentage" label="Deposit percentage">
            <Input
              id="depositPercentage"
              type="number"
              min="1"
              max="100"
              {...register("depositPercentage", { valueAsNumber: true })}
            />
          </Field>
          <Field id="warrantyDays" label="Warranty days">
            <Input
              id="warrantyDays"
              type="number"
              min="0"
              {...register("warrantyDays", { valueAsNumber: true })}
            />
          </Field>
          {availability === "IN_STOCK" ? (
            <Field id="stockQuantity" label="Stock quantity">
              <Input
                id="stockQuantity"
                type="number"
                min="0"
                {...register("stockQuantity")}
              />
            </Field>
          ) : (
            <>
              <Field
                id="estimatedDeliveryMinDays"
                label="Minimum delivery days"
              >
                <Input
                  id="estimatedDeliveryMinDays"
                  type="number"
                  min="1"
                  {...register("estimatedDeliveryMinDays")}
                />
              </Field>
              <Field
                id="estimatedDeliveryMaxDays"
                label="Maximum delivery days"
              >
                <Input
                  id="estimatedDeliveryMaxDays"
                  type="number"
                  min="1"
                  {...register("estimatedDeliveryMaxDays")}
                />
              </Field>
            </>
          )}
          <div className="md:col-span-2">
            <Field id="notes" label="Offer notes">
              <Textarea id="notes" {...register("notes")} />
            </Field>
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="size-5 accent-[var(--brand)]"
              {...register("active")}
            />{" "}
            Active and sellable
          </label>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold">Automatic payment calculation</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Money label="Total" value={priceCents} />
            <Money label={`${percentage}% deposit`} value={deposit} />
            <Money
              label={`${100 - percentage}% balance`}
              value={calculateBalanceCents(Math.max(0, priceCents), percentage)}
            />
          </div>
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save offer"}
        </Button>
        {offer && (
          <Button
            type="button"
            variant="outline"
            onClick={handleSubmit((values) => submit(values, true))}
          >
            <Copy className="size-4" /> Duplicate as inactive
          </Button>
        )}
        <Button asChild type="button" variant="ghost">
          <Link href="/offers">Back</Link>
        </Button>
        {offer && (
          <Button
            type="button"
            variant="destructive"
            className="sm:ml-auto"
            onClick={() => void remove()}
          >
            <Trash2 className="size-4" /> Delete or deactivate
          </Button>
        )}
      </div>
    </form>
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
function Money({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-neutral-50 p-4">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-2 text-xl font-bold">{formatCurrency(value)}</p>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { businessSettingsSchema } from "@zimphones/schemas";
import type { BusinessSettings } from "@zimphones/types";
import {
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Textarea,
} from "@zimphones/ui";
interface Values {
  businessName: string;
  whatsappNumber: string;
  supportEmail: string;
  depositPercentage: number;
  defaultWarrantyDays: number;
  inStockMessage: string;
  orderFromChinaMessage: string;
  catalogueImageDisclaimer: string;
  collectionInstructions: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  x: string;
  maintenanceMode: boolean;
}
export function SettingsForm({ settings }: { settings: BusinessSettings }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Values>({
    defaultValues: {
      businessName: settings.businessName,
      whatsappNumber: settings.whatsappNumber,
      supportEmail: settings.supportEmail,
      depositPercentage: settings.depositPercentage,
      defaultWarrantyDays: settings.defaultWarrantyDays,
      inStockMessage: settings.inStockMessage,
      orderFromChinaMessage: settings.orderFromChinaMessage,
      catalogueImageDisclaimer: settings.catalogueImageDisclaimer,
      collectionInstructions: settings.collectionInstructions,
      facebook: settings.socialLinks.facebook ?? "",
      instagram: settings.socialLinks.instagram ?? "",
      tiktok: settings.socialLinks.tiktok ?? "",
      x: settings.socialLinks.x ?? "",
      maintenanceMode: settings.maintenanceMode,
    },
  });
  async function submit(values: Values) {
    setMessage(null);
    const parsed = businessSettingsSchema.safeParse({
      businessName: values.businessName,
      whatsappNumber: values.whatsappNumber.replace(/\D/g, ""),
      supportEmail: values.supportEmail,
      depositPercentage: Number(values.depositPercentage),
      currency: "USD",
      defaultWarrantyDays: Number(values.defaultWarrantyDays),
      inStockMessage: values.inStockMessage,
      orderFromChinaMessage: values.orderFromChinaMessage,
      catalogueImageDisclaimer: values.catalogueImageDisclaimer,
      collectionInstructions: values.collectionInstructions,
      socialLinks: {
        facebook: values.facebook,
        instagram: values.instagram,
        tiktok: values.tiktok,
        x: values.x,
      },
      maintenanceMode: values.maintenanceMode,
    });
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Check the settings.");
      return;
    }
    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data: parsed.data }),
    });
    const result = (await response.json()) as { message?: string };
    if (!response.ok) setMessage(result.message ?? "Could not save settings.");
    else {
      setMessage("Settings saved. Existing orders were not changed.");
      router.refresh();
    }
  }
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6">
      {message && (
        <p
          className={`rounded-xl p-4 text-sm ${message.startsWith("Settings saved") ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}
        >
          {message}
        </p>
      )}
      <Card>
        <CardContent className="grid gap-5 p-6 md:grid-cols-2">
          <Field id="businessName" label="Business name">
            <Input id="businessName" {...register("businessName")} />
          </Field>
          <Field
            id="whatsappNumber"
            label="WhatsApp number (international digits)"
          >
            <Input id="whatsappNumber" {...register("whatsappNumber")} />
          </Field>
          <Field id="supportEmail" label="Support email">
            <Input
              id="supportEmail"
              type="email"
              {...register("supportEmail")}
            />
          </Field>
          <Field id="depositPercentage" label="Default deposit percentage">
            <Input
              id="depositPercentage"
              type="number"
              min="1"
              max="100"
              {...register("depositPercentage", { valueAsNumber: true })}
            />
          </Field>
          <Field id="defaultWarrantyDays" label="Default warranty days">
            <Input
              id="defaultWarrantyDays"
              type="number"
              min="0"
              {...register("defaultWarrantyDays", { valueAsNumber: true })}
            />
          </Field>
          <div className="md:col-span-2">
            <Field id="inStockMessage" label="In-stock message">
              <Textarea id="inStockMessage" {...register("inStockMessage")} />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field id="orderFromChinaMessage" label="Order-from-China message">
              <Textarea
                id="orderFromChinaMessage"
                {...register("orderFromChinaMessage")}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field
              id="catalogueImageDisclaimer"
              label="Catalogue image disclaimer"
            >
              <Textarea
                id="catalogueImageDisclaimer"
                className="min-h-28"
                {...register("catalogueImageDisclaimer")}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field id="collectionInstructions" label="Collection instructions">
              <Textarea
                id="collectionInstructions"
                className="min-h-32"
                {...register("collectionInstructions")}
              />
            </Field>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="grid gap-5 p-6 md:grid-cols-2">
          <Field id="facebook" label="Facebook URL">
            <Input id="facebook" type="url" {...register("facebook")} />
          </Field>
          <Field id="instagram" label="Instagram URL">
            <Input id="instagram" type="url" {...register("instagram")} />
          </Field>
          <Field id="tiktok" label="TikTok URL">
            <Input id="tiktok" type="url" {...register("tiktok")} />
          </Field>
          <Field id="x" label="X URL">
            <Input id="x" type="url" {...register("x")} />
          </Field>
          <label className="flex items-center gap-3 text-sm md:col-span-2">
            <input
              type="checkbox"
              className="size-5 accent-[var(--brand)]"
              {...register("maintenanceMode")}
            />{" "}
            Maintenance mode enabled
          </label>
        </CardContent>
      </Card>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Save settings"}
      </Button>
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

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { phoneModelInputSchema } from "@zimphones/schemas";
import type { Brand, CatalogueImage, PhoneModel } from "@zimphones/types";
import {
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Textarea,
} from "@zimphones/ui";
import { slugify } from "@zimphones/utils";

interface FormValues {
  brand: Brand;
  name: string;
  slug: string;
  series: string;
  modelNumber: string;
  shortDescription: string;
  fullDescription: string;
  specificationsText: string;
  colorsText: string;
  keywordsText: string;
  seoTitle: string;
  seoDescription: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
  archived: boolean;
}

export function ModelForm({ model }: { model?: PhoneModel }) {
  const router = useRouter();
  const uploadGroup = useMemo(
    () => model?.id ?? crypto.randomUUID(),
    [model?.id],
  );
  const [images, setImages] = useState<CatalogueImage[]>(model?.imageSet ?? []);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      brand: model?.brand ?? "APPLE",
      name: model?.name ?? "",
      slug: model?.slug ?? "",
      series: model?.series ?? "",
      modelNumber: model?.modelNumber ?? "",
      shortDescription: model?.shortDescription ?? "",
      fullDescription: model?.fullDescription ?? "",
      specificationsText: model
        ? Object.entries(model.specifications)
            .map(([key, value]) => `${key}: ${value}`)
            .join("\n")
        : "",
      colorsText: model
        ? model.availableColors
            .map((color) => `${color.name}${color.hex ? `|${color.hex}` : ""}`)
            .join("\n")
        : "",
      keywordsText: model?.searchKeywords.join(", ") ?? "",
      seoTitle: model?.seoTitle ?? "",
      seoDescription: model?.seoDescription ?? "",
      sortOrder: model?.sortOrder ?? 100,
      featured: model?.featured ?? false,
      published: model?.published ?? false,
      archived: model?.archived ?? false,
    },
  });
  const name = useWatch({ control, name: "name" }) ?? "";

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    if (images.length + files.length > 3) {
      setError("A model can have no more than three catalogue images.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const additions: CatalogueImage[] = [];
      for (const file of Array.from(files)) {
        const data = new FormData();
        data.set("file", file);
        data.set("modelId", uploadGroup);
        data.set("alt", name || "Phone catalogue image");
        const response = await fetch("/api/images", {
          method: "POST",
          body: data,
        });
        const result = (await response.json()) as {
          image?: CatalogueImage;
          message?: string;
        };
        if (!response.ok || !result.image)
          throw new Error(result.message ?? "Image upload failed.");
        additions.push({
          ...result.image,
          sortOrder: images.length + additions.length,
        });
      }
      setImages((current) => [...current, ...additions].slice(0, 3));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    setImages((current) => {
      const target = current[index];
      if (target?.storagePath)
        setImagesToDelete((paths) => [
          ...paths,
          target.storagePath!,
          ...(target.thumbnailStoragePath ? [target.thumbnailStoragePath] : []),
        ]);
      return current
        .filter((_, itemIndex) => itemIndex !== index)
        .map((image, itemIndex) => ({ ...image, sortOrder: itemIndex }));
    });
  }
  function moveImage(index: number, direction: -1 | 1) {
    setImages((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next.map((image, itemIndex) => ({
        ...image,
        sortOrder: itemIndex,
      }));
    });
  }

  async function submit(values: FormValues) {
    setError(null);
    const specifications = parseKeyValueLines(values.specificationsText);
    const availableColors = values.colorsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [colorName, hex] = line.split("|").map((part) => part?.trim());
        return { name: colorName ?? "", ...(hex ? { hex } : {}) };
      });
    const slug = values.slug.trim() || slugify(values.name);
    const payload = {
      brand: values.brand,
      name: values.name,
      slug,
      series: values.series,
      modelNumber: values.modelNumber || undefined,
      shortDescription: values.shortDescription,
      fullDescription: values.fullDescription,
      specifications,
      availableColors,
      imageSet: images,
      thumbnailUrl:
        images[0]?.thumbnailUrl ??
        images[0]?.url ??
        "/placeholders/phone-1.svg",
      imageAltText: images[0]?.alt ?? `${values.name} catalogue image`,
      featured: values.featured,
      published: values.published,
      archived: values.archived,
      searchKeywords: values.keywordsText
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean),
      seoTitle: values.seoTitle,
      seoDescription: values.seoDescription,
      sortOrder: Number(values.sortOrder),
    };
    const parsed = phoneModelInputSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the model details.");
      return;
    }
    const response = await fetch(
      model ? `/api/models/${model.id}` : "/api/models",
      {
        method: model ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          model ? { data: parsed.data, imagesToDelete } : { data: parsed.data },
        ),
      },
    );
    const result = (await response.json()) as { id?: string; message?: string };
    if (!response.ok) {
      setError(result.message ?? "Could not save the model.");
      return;
    }
    router.push(`/models/${result.id ?? model?.id}/edit`);
    router.refresh();
  }

  async function removeModel() {
    if (
      !model ||
      !window.confirm(
        "Delete this unused model, or archive it automatically if orders exist?",
      )
    )
      return;
    const response = await fetch(`/api/models/${model.id}`, {
      method: "DELETE",
    });
    const result = (await response.json()) as { message?: string };
    if (!response.ok) {
      setError(result.message ?? "Could not remove the model.");
      return;
    }
    router.push("/models");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6">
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
          <Field id="brand" label="Brand">
            <select
              id="brand"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3"
              {...register("brand")}
            >
              <option value="APPLE">Apple iPhone</option>
              <option value="SAMSUNG">Samsung Galaxy S-series</option>
            </select>
          </Field>
          <Field id="name" label="Model name">
            <Input id="name" {...register("name", { required: true })} />
          </Field>
          <Field id="slug" label="URL slug">
            <div className="flex gap-2">
              <Input id="slug" {...register("slug")} />
              <Button
                type="button"
                variant="outline"
                onClick={() => setValue("slug", slugify(name))}
              >
                Generate
              </Button>
            </div>
          </Field>
          <Field id="series" label="Series">
            <Input
              id="series"
              placeholder="e.g. iPhone 16 or Galaxy S25"
              {...register("series")}
            />
          </Field>
          <Field id="modelNumber" label="Model number (optional)">
            <Input id="modelNumber" {...register("modelNumber")} />
          </Field>
          <Field id="sortOrder" label="Sort order">
            <Input
              id="sortOrder"
              type="number"
              min="0"
              {...register("sortOrder", { valueAsNumber: true })}
            />
          </Field>
          <div className="md:col-span-2">
            <Field id="shortDescription" label="Short description">
              <Textarea
                id="shortDescription"
                className="min-h-24"
                {...register("shortDescription")}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field id="fullDescription" label="Full description">
              <Textarea
                id="fullDescription"
                className="min-h-40"
                {...register("fullDescription")}
              />
            </Field>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Catalogue images</h2>
              <p className="mt-1 text-sm text-neutral-600">
                JPEG, PNG or WebP; maximum 10 MB each. The server creates
                optimized WebP files and thumbnails.
              </p>
            </div>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-semibold text-white">
              <ImagePlus className="size-4" />
              {uploading ? "Processing…" : "Upload images"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                disabled={uploading || images.length >= 3}
                onChange={(event) => void uploadFiles(event.target.files)}
              />
            </label>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {images.map((image, index) => (
              <div
                key={image.storagePath ?? image.url}
                className="rounded-2xl border border-neutral-200 p-3"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100">
                  <Image
                    src={image.thumbnailUrl ?? image.url}
                    alt={image.alt}
                    fill
                    sizes="240px"
                    className="object-contain p-2"
                  />
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => moveImage(index, -1)}
                    disabled={index === 0}
                    aria-label="Move image earlier"
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => moveImage(index, 1)}
                    disabled={index === images.length - 1}
                    aria-label="Move image later"
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    onClick={() => removeImage(index)}
                    aria-label="Remove image"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
            {!images.length && (
              <p className="col-span-full rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-600">
                No images uploaded. A neutral placeholder will be used.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="grid gap-5 p-6 md:grid-cols-2">
          <Field
            id="specificationsText"
            label="Specifications (one Key: Value per line)"
          >
            <Textarea
              id="specificationsText"
              className="min-h-48 font-mono text-sm"
              placeholder="Display: 6.3-inch OLED\nChip: Example chip"
              {...register("specificationsText")}
            />
          </Field>
          <Field id="colorsText" label="Colours (one per line: Name|#hex)">
            <Textarea
              id="colorsText"
              className="min-h-48 font-mono text-sm"
              placeholder="Black Titanium|#3b3b3b\nNatural Titanium|#b7aa96"
              {...register("colorsText")}
            />
          </Field>
          <div className="md:col-span-2">
            <Field id="keywordsText" label="Search keywords (comma-separated)">
              <Input id="keywordsText" {...register("keywordsText")} />
            </Field>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="grid gap-5 p-6 md:grid-cols-2">
          <Field id="seoTitle" label="SEO title">
            <Input id="seoTitle" {...register("seoTitle")} />
          </Field>
          <Field id="seoDescription" label="SEO description">
            <Textarea
              id="seoDescription"
              className="min-h-24"
              {...register("seoDescription")}
            />
          </Field>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="size-5 accent-[var(--brand)]"
              {...register("featured")}
            />{" "}
            Featured on the storefront
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="size-5 accent-[var(--brand)]"
              {...register("published")}
            />{" "}
            Published publicly
          </label>
          {model && (
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                className="size-5 accent-[var(--brand)]"
                {...register("archived")}
              />{" "}
              Archived
            </label>
          )}
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting || uploading}>
          {isSubmitting ? "Saving…" : "Save model"}
        </Button>
        {model?.published && (
          <Button asChild type="button" variant="outline">
            <a
              href={`${process.env.NEXT_PUBLIC_STOREFRONT_URL ?? "http://localhost:3000"}/phones/${model.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink className="size-4" /> Preview public page
            </a>
          </Button>
        )}
        <Button asChild type="button" variant="ghost">
          <Link href="/models">Back</Link>
        </Button>
        {model && (
          <Button
            type="button"
            variant="destructive"
            className="sm:ml-auto"
            onClick={() => void removeModel()}
          >
            <Trash2 className="size-4" /> Delete or archive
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
function parseKeyValueLines(value: string): Record<string, string> {
  return Object.fromEntries(
    value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const separator = line.indexOf(":");
        return separator > 0
          ? [line.slice(0, separator).trim(), line.slice(separator + 1).trim()]
          : [line, "Not specified"];
      }),
  );
}

import Image from "next/image";
import Link from "next/link";
import type { PhoneModel } from "@zimphones/types";
import { Badge, Button, Card, CardContent } from "@zimphones/ui";
import {
  availabilityLabels,
  brandLabels,
  calculateDepositCents,
  conditionLabels,
  formatCurrency,
} from "@zimphones/utils";

export function ProductCard({
  model,
  priority = false,
}: {
  model: PhoneModel;
  priority?: boolean;
}) {
  const range =
    model.minPriceCents === model.maxPriceCents
      ? formatCurrency(model.minPriceCents)
      : `${formatCurrency(model.minPriceCents)} – ${formatCurrency(model.maxPriceCents)}`;
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        href={`/phones/${model.slug}`}
        className="relative block aspect-square overflow-hidden bg-neutral-100 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none focus-visible:ring-inset"
      >
        <Image
          src={model.thumbnailUrl || "/placeholders/phone-1.svg"}
          alt={model.imageAltText}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-contain p-5 transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          priority={priority}
        />
      </Link>
      <CardContent className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          {brandLabels[model.brand]}
        </p>
        <h3 className="mt-1 text-base font-semibold text-neutral-950">
          <Link
            href={`/phones/${model.slug}`}
            className="hover:text-[var(--brand)]"
          >
            {model.name}
          </Link>
        </h3>
        <p className="mt-2 font-semibold text-neutral-950">
          {model.minPriceCents > 0 ? range : "Price on request"}
        </p>
        {model.minPriceCents > 0 && (
          <p className="mt-1 text-xs text-neutral-600">
            Deposit from{" "}
            {formatCurrency(calculateDepositCents(model.minPriceCents, 60))}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {model.activeAvailabilities.map((value) => (
            <Badge
              key={value}
              variant={value === "IN_STOCK" ? "success" : "warning"}
            >
              {availabilityLabels[value]}
            </Badge>
          ))}
          {model.activeConditions.map((value) => (
            <Badge key={value} variant="secondary">
              {conditionLabels[value]}
            </Badge>
          ))}
        </div>
        <p className="mt-3 text-xs text-neutral-500">
          {model.activeStorageOptions.join(" · ")}
        </p>
        <Button asChild variant="outline" className="mt-4 w-full">
          <Link href={`/phones/${model.slug}`}>View phone</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button, Input, Label } from "@zimphones/ui";
import { AVAILABILITIES, BRANDS, CONDITIONS } from "@zimphones/types";
import {
  availabilityLabels,
  brandLabels,
  conditionLabels,
} from "@zimphones/utils";

export function CatalogueFilters({
  values,
}: {
  values: Record<string, string | undefined>;
}) {
  return (
    <form
      action="/shop"
      method="get"
      className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <SlidersHorizontal className="size-4" /> Filters
        </h2>
        <Button asChild variant="ghost" size="sm">
          <Link href="/shop">
            <X className="size-4" /> Clear all
          </Link>
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="md:col-span-2 lg:col-span-2">
          <Label htmlFor="search">Search model</Label>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-neutral-400" />
            <Input
              id="search"
              name="search"
              defaultValue={values.search}
              placeholder="e.g. iPhone 16 Pro"
              className="pl-10"
            />
          </div>
        </div>
        <FilterSelect
          label="Brand"
          name="brand"
          value={values.brand}
          options={BRANDS.map((value) => [value, brandLabels[value]])}
        />
        <FilterSelect
          label="Condition"
          name="condition"
          value={values.condition}
          options={CONDITIONS.map((value) => [value, conditionLabels[value]])}
        />
        <FilterSelect
          label="Availability"
          name="availability"
          value={values.availability}
          options={AVAILABILITIES.map((value) => [
            value,
            availabilityLabels[value],
          ])}
        />
        <div>
          <Label htmlFor="storage">Storage</Label>
          <Input
            id="storage"
            name="storage"
            defaultValue={values.storage}
            placeholder="e.g. 256GB"
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="minPrice">Minimum price (USD)</Label>
          <Input
            id="minPrice"
            name="minPrice"
            type="number"
            min="0"
            step="1"
            defaultValue={values.minPrice}
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="maxPrice">Maximum price (USD)</Label>
          <Input
            id="maxPrice"
            name="maxPrice"
            type="number"
            min="0"
            step="1"
            defaultValue={values.maxPrice}
            className="mt-2"
          />
        </div>
        <FilterSelect
          label="Sort"
          name="sort"
          value={values.sort}
          options={[
            ["PRICE_ASC", "Price: low to high"],
            ["PRICE_DESC", "Price: high to low"],
            ["NEWEST", "Newest"],
            ["BEST_CONDITION", "Best condition"],
          ]}
        />
      </div>
      <Button type="submit" className="mt-5 w-full md:w-auto">
        Apply filters
      </Button>
    </form>
  );
}

function FilterSelect({
  label,
  name,
  value,
  options,
}: {
  label: string;
  name: string;
  value?: string;
  options: readonly (readonly [string, string])[];
}) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        defaultValue={value ?? ""}
        className="mt-2 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm outline-none focus-visible:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--brand)_25%,transparent)]"
      >
        <option value="">All</option>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  );
}

import { unstable_cache } from "next/cache";
import {
  getBusinessSettings,
  getFeaturedModels,
  getOffersForModel,
  getPhoneModelBySlug,
  listPublicPhoneModels,
} from "@zimphones/firebase-admin";
import type { CatalogueFilters } from "@zimphones/types";

export const getCachedBusinessSettings = unstable_cache(
  getBusinessSettings,
  ["business-settings"],
  {
    revalidate: 300,
    tags: ["settings"],
  },
);

export const getCachedFeaturedModels = unstable_cache(
  getFeaturedModels,
  ["featured-models"],
  {
    revalidate: 300,
    tags: ["catalogue"],
  },
);

export const getCachedCatalogue = unstable_cache(
  async (filters: CatalogueFilters) => listPublicPhoneModels(filters),
  ["catalogue-list"],
  { revalidate: 300, tags: ["catalogue"] },
);

export const getCachedProduct = unstable_cache(
  async (slug: string) => {
    const model = await getPhoneModelBySlug(slug);
    if (!model) return null;
    const offers = await getOffersForModel(model.id, true);
    return { model, offers };
  },
  ["catalogue-product"],
  { revalidate: 300, tags: ["catalogue"] },
);

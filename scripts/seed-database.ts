import "dotenv/config";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@zimphones/firebase-admin";
import { calculateBalanceCents, calculateDepositCents } from "@zimphones/utils";
import type { Availability, Brand, PhoneCondition } from "@zimphones/types";

const SAMPLE_NOTICE =
  "SAMPLE DATA — review all prices, descriptions, warranty terms and availability before launch.";
const db = getAdminDb();
const actor = "seed-script";

const models = [
  {
    id: "sample-iphone-16",
    brand: "APPLE" as Brand,
    name: "iPhone 16",
    slug: "iphone-16",
    series: "iPhone 16",
    shortDescription:
      "Sample iPhone catalogue entry for development and review.",
    fullDescription: `${SAMPLE_NOTICE}\n\nNeutral placeholder content for a modern iPhone model. Replace with verified specifications and authorised images before launch.`,
    specifications: {
      Display: "Sample specification — verify before launch",
      Chip: "Sample specification — verify before launch",
      Camera: "Sample specification — verify before launch",
    },
    availableColors: [
      { name: "Black", hex: "#2f3033" },
      { name: "Ultramarine", hex: "#4b5aa7" },
    ],
    featured: true,
    sortOrder: 10,
  },
  {
    id: "sample-iphone-16-pro",
    brand: "APPLE" as Brand,
    name: "iPhone 16 Pro",
    slug: "iphone-16-pro",
    series: "iPhone 16 Pro",
    shortDescription: "Sample premium iPhone catalogue entry.",
    fullDescription: `${SAMPLE_NOTICE}\n\nReplace this text with verified model information before publication.`,
    specifications: {
      Display: "Sample specification — verify",
      Chip: "Sample specification — verify",
      Material: "Sample specification — verify",
    },
    availableColors: [
      { name: "Black Titanium", hex: "#3b3b3b" },
      { name: "Natural Titanium", hex: "#b8ad98" },
    ],
    featured: true,
    sortOrder: 20,
  },
  {
    id: "sample-galaxy-s25",
    brand: "SAMSUNG" as Brand,
    name: "Samsung Galaxy S25",
    slug: "samsung-galaxy-s25",
    series: "Galaxy S25",
    shortDescription: "Sample Galaxy S-series catalogue entry.",
    fullDescription: `${SAMPLE_NOTICE}\n\nReplace with verified specifications and authorised images before launch.`,
    specifications: {
      Display: "Sample specification — verify",
      Processor: "Sample specification — verify",
      Camera: "Sample specification — verify",
    },
    availableColors: [
      { name: "Navy", hex: "#4c5266" },
      { name: "Silver Shadow", hex: "#c5c6c7" },
    ],
    featured: true,
    sortOrder: 30,
  },
  {
    id: "sample-galaxy-s25-ultra",
    brand: "SAMSUNG" as Brand,
    name: "Samsung Galaxy S25 Ultra",
    slug: "samsung-galaxy-s25-ultra",
    series: "Galaxy S25 Ultra",
    shortDescription: "Sample flagship Samsung catalogue entry.",
    fullDescription: `${SAMPLE_NOTICE}\n\nReplace with verified specifications and authorised images before launch.`,
    specifications: {
      Display: "Sample specification — verify",
      Processor: "Sample specification — verify",
      S_Pen: "Sample specification — verify",
    },
    availableColors: [
      { name: "Titanium Black", hex: "#343434" },
      { name: "Titanium Gray", hex: "#a7a39a" },
    ],
    featured: true,
    sortOrder: 40,
  },
];

const offers: Array<{
  id: string;
  phoneModelId: string;
  storage: string;
  color: string;
  condition: PhoneCondition;
  availability: Availability;
  priceCents: number;
  stockQuantity?: number;
  estimatedDeliveryMinDays?: number;
  estimatedDeliveryMaxDays?: number;
  warrantyDays: number;
}> = [
  {
    id: "sample-offer-iphone16-boxed",
    phoneModelId: "sample-iphone-16",
    storage: "128GB",
    color: "Black",
    condition: "BOXED",
    availability: "IN_STOCK",
    priceCents: 99900,
    stockQuantity: 3,
    warrantyDays: 90,
  },
  {
    id: "sample-offer-iphone16-99",
    phoneModelId: "sample-iphone-16",
    storage: "256GB",
    color: "Ultramarine",
    condition: "LIKE_NEW_99",
    availability: "ORDER_FROM_CHINA",
    priceCents: 89900,
    estimatedDeliveryMinDays: 14,
    estimatedDeliveryMaxDays: 21,
    warrantyDays: 30,
  },
  {
    id: "sample-offer-iphone16pro-used",
    phoneModelId: "sample-iphone-16-pro",
    storage: "256GB",
    color: "Natural Titanium",
    condition: "USED_90",
    availability: "IN_STOCK",
    priceCents: 109900,
    stockQuantity: 1,
    warrantyDays: 30,
  },
  {
    id: "sample-offer-iphone16pro-boxed",
    phoneModelId: "sample-iphone-16-pro",
    storage: "512GB",
    color: "Black Titanium",
    condition: "BOXED",
    availability: "ORDER_FROM_CHINA",
    priceCents: 139900,
    estimatedDeliveryMinDays: 14,
    estimatedDeliveryMaxDays: 24,
    warrantyDays: 90,
  },
  {
    id: "sample-offer-s25-boxed",
    phoneModelId: "sample-galaxy-s25",
    storage: "256GB",
    color: "Navy",
    condition: "BOXED",
    availability: "IN_STOCK",
    priceCents: 94900,
    stockQuantity: 4,
    warrantyDays: 90,
  },
  {
    id: "sample-offer-s25-99",
    phoneModelId: "sample-galaxy-s25",
    storage: "256GB",
    color: "Silver Shadow",
    condition: "LIKE_NEW_99",
    availability: "ORDER_FROM_CHINA",
    priceCents: 79900,
    estimatedDeliveryMinDays: 12,
    estimatedDeliveryMaxDays: 20,
    warrantyDays: 30,
  },
  {
    id: "sample-offer-s25ultra-boxed",
    phoneModelId: "sample-galaxy-s25-ultra",
    storage: "512GB",
    color: "Titanium Black",
    condition: "BOXED",
    availability: "ORDER_FROM_CHINA",
    priceCents: 129900,
    estimatedDeliveryMinDays: 14,
    estimatedDeliveryMaxDays: 24,
    warrantyDays: 90,
  },
  {
    id: "sample-offer-s25ultra-used",
    phoneModelId: "sample-galaxy-s25-ultra",
    storage: "256GB",
    color: "Titanium Gray",
    condition: "USED_90",
    availability: "IN_STOCK",
    priceCents: 99900,
    stockQuantity: 2,
    warrantyDays: 30,
  },
];

async function seed() {
  const batch = db.batch();
  for (const model of models) {
    const related = offers.filter((offer) => offer.phoneModelId === model.id);
    const prices = related.map((offer) => offer.priceCents);
    const imageSet = [0, 1, 2].map((index) => ({
      url: `/placeholders/phone-${index + 1}.svg`,
      width: 600,
      height: 600,
      alt: `${model.name} neutral placeholder view ${index + 1}`,
      sortOrder: index,
    }));
    batch.set(db.collection("phoneModels").doc(model.id), {
      ...model,
      modelNumber: "",
      imageSet,
      thumbnailUrl: "/placeholders/phone-1.svg",
      imageAltText: `${model.name} neutral placeholder`,
      published: true,
      archived: false,
      searchKeywords: [
        model.name.toLowerCase(),
        model.series.toLowerCase(),
        model.brand === "APPLE" ? "iphone" : "samsung galaxy s",
      ],
      seoTitle: `${model.name} sample listing`,
      seoDescription: "Sample development listing. Review before launch.",
      minPriceCents: Math.min(...prices),
      maxPriceCents: Math.max(...prices),
      activeConditions: [...new Set(related.map((offer) => offer.condition))],
      activeAvailabilities: [
        ...new Set(related.map((offer) => offer.availability)),
      ],
      activeStorageOptions: [...new Set(related.map((offer) => offer.storage))],
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: actor,
      updatedBy: actor,
    });
  }
  for (const offer of offers) {
    const model = models.find((item) => item.id === offer.phoneModelId)!;
    const depositPercentage = 60;
    batch.set(db.collection("offers").doc(offer.id), {
      ...offer,
      brand: model.brand,
      modelName: model.name,
      modelSlug: model.slug,
      depositPercentage,
      depositAmountCents: calculateDepositCents(
        offer.priceCents,
        depositPercentage,
      ),
      balanceAmountCents: calculateBalanceCents(
        offer.priceCents,
        depositPercentage,
      ),
      notes: SAMPLE_NOTICE,
      active: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: actor,
      updatedBy: actor,
    });
  }
  batch.set(db.collection("settings").doc("business"), {
    businessName: "ZimPhones",
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "8613260050047",
    supportEmail: "support@example.com",
    depositPercentage: 60,
    currency: "USD",
    defaultWarrantyDays: 30,
    inStockMessage: "Available in Zimbabwe, subject to final confirmation.",
    orderFromChinaMessage: "Ordered from China after the deposit is confirmed.",
    catalogueImageDisclaimer:
      "Catalogue images are for model and colour reference. Actual photographs and condition details for used devices will be provided on WhatsApp before payment confirmation.",
    collectionInstructions: "Confirm collection location and time on WhatsApp.",
    socialLinks: {},
    maintenanceMode: false,
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: actor,
  });
  await batch.commit();
  console.log(
    `Seeded ${models.length} sample models and ${offers.length} sample offers.`,
  );
  console.log(SAMPLE_NOTICE);
}

await seed();

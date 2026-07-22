import type {
  Availability,
  Brand,
  Offer,
  PhoneCondition,
  ProductSnapshot,
} from "@zimphones/types";

export const availabilityLabels: Record<Availability, string> = {
  IN_STOCK: "In stock",
  ORDER_FROM_CHINA: "Order from China",
};

export const conditionLabels: Record<PhoneCondition, string> = {
  BOXED: "Boxed",
  LIKE_NEW_99: "99% Like New",
  USED_90: "90% Used",
};

export const brandLabels: Record<Brand, string> = {
  APPLE: "Apple",
  SAMSUNG: "Samsung",
};

export const orderStatusLabels = {
  NEW: "New",
  CONTACTED: "Contacted",
  AWAITING_DEPOSIT: "Awaiting deposit",
  DEPOSIT_PAID: "Deposit paid",
  PURCHASED_IN_CHINA: "Purchased in China",
  IN_TRANSIT: "In transit",
  READY_FOR_COLLECTION: "Ready for collection",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
} as const;

export const depositStatusLabels = {
  NOT_PAID: "Not paid",
  PENDING_VERIFICATION: "Pending verification",
  PAID: "Paid",
  REFUNDED: "Refunded",
} as const;

export const balanceStatusLabels = {
  NOT_PAID: "Not paid",
  PAID: "Paid",
} as const;

export function formatCurrency(cents: number): string {
  if (!Number.isInteger(cents)) {
    throw new TypeError("Money must be provided as integer cents.");
  }
  return new Intl.NumberFormat("en-ZW", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function calculateDepositCents(
  priceCents: number,
  depositPercentage = 60,
): number {
  assertMoneyInputs(priceCents, depositPercentage);
  return Math.round((priceCents * depositPercentage) / 100);
}

export function calculateBalanceCents(
  priceCents: number,
  depositPercentage = 60,
): number {
  return priceCents - calculateDepositCents(priceCents, depositPercentage);
}

function assertMoneyInputs(
  priceCents: number,
  depositPercentage: number,
): void {
  if (!Number.isInteger(priceCents) || priceCents < 0) {
    throw new RangeError(
      "Price must be a non-negative integer number of cents.",
    );
  }
  if (
    !Number.isInteger(depositPercentage) ||
    depositPercentage < 0 ||
    depositPercentage > 100
  ) {
    throw new RangeError(
      "Deposit percentage must be an integer between 0 and 100.",
    );
  }
}

export function normalizeZimbabwePhoneNumber(input: string): string {
  const compact = input.trim().replace(/[\s()-]/g, "");
  let local: string;

  if (/^\+2637\d{8}$/.test(compact)) {
    return compact;
  }
  if (/^2637\d{8}$/.test(compact)) {
    return `+${compact}`;
  }
  if (/^07\d{8}$/.test(compact)) {
    local = compact.slice(1);
    return `+263${local}`;
  }

  throw new Error(
    "Enter a valid Zimbabwe mobile number, for example 0771234567.",
  );
}

export function maskPhoneNumber(phone: string): string {
  const compact = phone.replace(/\s/g, "");
  if (compact.length < 7) return "***";
  return `${compact.slice(0, 4)}***${compact.slice(-3)}`;
}

export function sanitizePlainText(value: string, maxLength = 1000): string {
  const withoutControlCharacters = Array.from(value, (character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return codePoint <= 31 || codePoint === 127 ? " " : character;
  }).join("");

  return withoutControlCharacters
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function buildProductSnapshot(
  offer: Offer,
  thumbnailUrl: string,
): ProductSnapshot {
  return {
    phoneModelId: offer.phoneModelId,
    offerId: offer.id,
    brand: offer.brand,
    modelName: offer.modelName,
    modelSlug: offer.modelSlug,
    storage: offer.storage,
    color: offer.color,
    condition: offer.condition,
    availability: offer.availability,
    warrantyDays: offer.warrantyDays,
    estimatedDeliveryMinDays: offer.estimatedDeliveryMinDays,
    estimatedDeliveryMaxDays: offer.estimatedDeliveryMaxDays,
    thumbnailUrl,
  };
}

export interface WhatsAppMessageInput {
  orderReference: string;
  modelName: string;
  storage: string;
  color: string;
  condition: PhoneCondition;
  availability: Availability;
  priceCents: number;
  depositAmountCents: number;
  balanceAmountCents: number;
  customerName: string;
  normalizedPhone: string;
  townOrArea: string;
}

export function generateWhatsAppMessage(input: WhatsAppMessageInput): string {
  return [
    "Hello, I would like to order:",
    "",
    `Order reference: ${input.orderReference}`,
    `Phone: ${input.modelName}`,
    `Storage: ${input.storage}`,
    `Colour: ${input.color}`,
    `Condition: ${conditionLabels[input.condition]}`,
    `Availability: ${availabilityLabels[input.availability]}`,
    `Total price: ${formatCurrency(input.priceCents)}`,
    `Deposit required: ${formatCurrency(input.depositAmountCents)}`,
    `Balance on collection: ${formatCurrency(input.balanceAmountCents)}`,
    "",
    `Name: ${input.customerName}`,
    `WhatsApp: ${input.normalizedPhone}`,
    `Town/Area: ${input.townOrArea}`,
    "",
    "Please confirm availability and the next steps.",
  ].join("\n");
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  message: string,
): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  if (!/^\d{8,15}$/.test(digits)) {
    throw new Error("The business WhatsApp number is invalid.");
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (value && typeof value === "object" && "toDate" in value) {
    const candidate = value as { toDate: () => Date };
    return candidate.toDate();
  }
  if (value && typeof value === "object" && "seconds" in value) {
    const candidate = value as { seconds: number };
    return new Date(candidate.seconds * 1000);
  }
  return null;
}

export function uniqueStrings(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

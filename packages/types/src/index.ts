export const BRANDS = ["APPLE", "SAMSUNG"] as const;
export type Brand = (typeof BRANDS)[number];

export const AVAILABILITIES = ["IN_STOCK", "ORDER_FROM_CHINA"] as const;
export type Availability = (typeof AVAILABILITIES)[number];

export const CONDITIONS = ["BOXED", "LIKE_NEW_99", "USED_90"] as const;
export type PhoneCondition = (typeof CONDITIONS)[number];

export const ORDER_STATUSES = [
  "NEW",
  "CONTACTED",
  "AWAITING_DEPOSIT",
  "DEPOSIT_PAID",
  "PURCHASED_IN_CHINA",
  "IN_TRANSIT",
  "READY_FOR_COLLECTION",
  "COMPLETED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const DEPOSIT_STATUSES = [
  "NOT_PAID",
  "PENDING_VERIFICATION",
  "PAID",
  "REFUNDED",
] as const;
export type DepositStatus = (typeof DEPOSIT_STATUSES)[number];

export const BALANCE_STATUSES = ["NOT_PAID", "PAID"] as const;
export type BalanceStatus = (typeof BALANCE_STATUSES)[number];

export type DateValue =
  Date | string | { seconds: number; nanoseconds: number } | null;

export interface PhoneColor {
  name: string;
  hex?: string;
}

export interface CatalogueImage {
  url: string;
  storagePath?: string;
  thumbnailUrl?: string;
  thumbnailStoragePath?: string;
  width: number;
  height: number;
  sizeBytes?: number;
  alt: string;
  sortOrder: number;
}

export interface PhoneModel {
  id: string;
  brand: Brand;
  name: string;
  slug: string;
  series: string;
  modelNumber?: string;
  shortDescription: string;
  fullDescription: string;
  specifications: Record<string, string>;
  availableColors: PhoneColor[];
  imageSet: CatalogueImage[];
  thumbnailUrl: string;
  imageAltText: string;
  featured: boolean;
  published: boolean;
  archived?: boolean;
  searchKeywords: string[];
  seoTitle: string;
  seoDescription: string;
  minPriceCents: number;
  maxPriceCents: number;
  activeConditions: PhoneCondition[];
  activeAvailabilities: Availability[];
  activeStorageOptions: string[];
  sortOrder: number;
  createdAt: DateValue;
  updatedAt: DateValue;
  createdBy: string;
  updatedBy: string;
}

export interface Offer {
  id: string;
  phoneModelId: string;
  brand: Brand;
  modelName: string;
  modelSlug: string;
  storage: string;
  color: string;
  condition: PhoneCondition;
  availability: Availability;
  priceCents: number;
  depositPercentage: number;
  depositAmountCents: number;
  balanceAmountCents: number;
  stockQuantity?: number;
  estimatedDeliveryMinDays?: number;
  estimatedDeliveryMaxDays?: number;
  warrantyDays: number;
  notes: string;
  active: boolean;
  createdAt: DateValue;
  updatedAt: DateValue;
  createdBy: string;
  updatedBy: string;
}

export interface ProductSnapshot {
  phoneModelId: string;
  offerId: string;
  brand: Brand;
  modelName: string;
  modelSlug: string;
  storage: string;
  color: string;
  condition: PhoneCondition;
  availability: Availability;
  warrantyDays: number;
  estimatedDeliveryMinDays?: number;
  estimatedDeliveryMaxDays?: number;
  thumbnailUrl: string;
}

export interface Order {
  id: string;
  orderReference: string;
  customerName: string;
  customerWhatsAppOriginal: string;
  customerWhatsAppNormalized: string;
  townOrArea: string;
  optionalNotes?: string;
  phoneModelId: string;
  offerId: string;
  productSnapshot: ProductSnapshot;
  priceCents: number;
  depositPercentage: number;
  depositAmountCents: number;
  balanceAmountCents: number;
  status: OrderStatus;
  depositStatus: DepositStatus;
  depositTransactionReference?: string;
  depositConfirmedAt?: DateValue;
  balanceStatus: BalanceStatus;
  balanceTransactionReference?: string;
  balanceConfirmedAt?: DateValue;
  source: "STOREFRONT";
  whatsappMessageText: string;
  createdAt: DateValue;
  updatedAt: DateValue;
  createdByIpHash?: string;
  internalAdminNotes: string;
  idempotencyKeyHash?: string;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  x?: string;
}

export interface BusinessSettings {
  id?: "business";
  businessName: string;
  whatsappNumber: string;
  supportEmail: string;
  depositPercentage: number;
  currency: "USD";
  defaultWarrantyDays: number;
  inStockMessage: string;
  orderFromChinaMessage: string;
  catalogueImageDisclaimer: string;
  collectionInstructions: string;
  socialLinks: SocialLinks;
  maintenanceMode: boolean;
  updatedAt?: DateValue;
  updatedBy?: string;
}

export interface AuditLog {
  id: string;
  administratorId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  beforeSummary: Record<string, unknown> | null;
  afterSummary: Record<string, unknown> | null;
  timestamp: DateValue;
}

export interface CatalogueFilters {
  search?: string;
  brand?: Brand;
  condition?: PhoneCondition;
  availability?: Availability;
  storage?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  sort?: "PRICE_ASC" | "PRICE_DESC" | "NEWEST" | "BEST_CONDITION";
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface AdminSession {
  uid: string;
  email?: string;
  admin: true;
}

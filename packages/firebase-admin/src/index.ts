import { getApps, initializeApp, cert, type App } from "firebase-admin/app";
import { getAppCheck } from "firebase-admin/app-check";
import { getAuth, type DecodedIdToken } from "firebase-admin/auth";
import {
  FieldValue,
  Timestamp,
  getFirestore,
  type DocumentData,
  type Firestore,
  type Query,
} from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";
import { parseServerEnv, type ServerEnv } from "@zimphones/schemas/env";
import type {
  AdminSession,
  AuditLog,
  Availability,
  BusinessSettings,
  CatalogueFilters,
  Offer,
  Order,
  PaginatedResult,
  PhoneCondition,
  PhoneModel,
} from "@zimphones/types";
import {
  buildProductSnapshot,
  calculateBalanceCents,
  calculateDepositCents,
  generateWhatsAppMessage,
  uniqueStrings,
} from "@zimphones/utils";
import {
  generateOrderReference,
  keyedHash,
  sha256,
} from "@zimphones/utils/server";

let cachedEnv: ServerEnv | null = null;
let cachedApp: App | null = null;

export function getServerEnv(): ServerEnv {
  cachedEnv ??= parseServerEnv(process.env);
  return cachedEnv;
}

export function getAdminApp(): App {
  if (cachedApp) return cachedApp;
  const existingApp = getApps()[0];
  if (existingApp) {
    cachedApp = existingApp;
    return cachedApp;
  }

  const env = getServerEnv();
  cachedApp = env.USE_FIREBASE_EMULATORS
    ? initializeApp({
        projectId: env.FIREBASE_PROJECT_ID,
        storageBucket: env.FIREBASE_STORAGE_BUCKET,
      })
    : initializeApp({
        credential: cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: env.FIREBASE_ADMIN_PRIVATE_KEY,
        }),
        projectId: env.FIREBASE_PROJECT_ID,
        storageBucket: env.FIREBASE_STORAGE_BUCKET,
      });
  return cachedApp;
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}

export function getAdminBucket(): ReturnType<Storage["bucket"]> {
  return getStorage(getAdminApp()).bucket();
}

export function structuredLog(
  level: "info" | "warn" | "error",
  event: string,
  data: Record<string, unknown> = {},
): void {
  const payload = JSON.stringify({
    level,
    event,
    at: new Date().toISOString(),
    ...data,
  });
  if (level === "error") console.error(payload);
  else if (level === "warn") console.warn(payload);
  else console.info(payload);
}

// The generic maps trusted Firestore repository reads to their domain interface.
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
function withId<T>(id: string, data: DocumentData): T {
  return { id, ...data } as T;
}

export async function verifyAppCheckToken(
  token: string | null,
): Promise<boolean> {
  const env = getServerEnv();
  if (!env.APP_CHECK_ENFORCEMENT && !token) return true;
  if (!token) return false;
  try {
    await getAppCheck(getAdminApp()).verifyToken(token);
    return true;
  } catch {
    return false;
  }
}

export async function createAdminSessionCookie(
  idToken: string,
): Promise<{ cookie: string; maxAgeMs: number }> {
  const env = getServerEnv();
  const decoded = await getAdminAuth().verifyIdToken(idToken, true);
  if (decoded.admin !== true) throw new Error("ADMIN_ROLE_REQUIRED");
  const maxAgeMs = env.SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000;
  const cookie = await getAdminAuth().createSessionCookie(idToken, {
    expiresIn: maxAgeMs,
  });
  return { cookie, maxAgeMs };
}

export async function verifyAdminSessionCookie(
  cookie: string | undefined,
): Promise<AdminSession | null> {
  if (!cookie) return null;
  try {
    const decoded = await getAdminAuth().verifySessionCookie(cookie, true);
    if (decoded.admin !== true) return null;
    return { uid: decoded.uid, email: decoded.email, admin: true };
  } catch {
    return null;
  }
}

export async function revokeAdminSessions(uid: string): Promise<void> {
  await getAdminAuth().revokeRefreshTokens(uid);
}

export async function setAdministratorClaim(uid: string): Promise<void> {
  const user = await getAdminAuth().getUser(uid);
  await getAdminAuth().setCustomUserClaims(uid, {
    ...(user.customClaims ?? {}),
    admin: true,
  });
}

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const snapshot = await getAdminDb()
    .collection("settings")
    .doc("business")
    .get();
  if (snapshot.exists)
    return withId<BusinessSettings>(snapshot.id, snapshot.data() ?? {});
  return {
    id: "business",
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
    collectionInstructions:
      "Collection arrangements are confirmed on WhatsApp after the phone is ready.",
    socialLinks: {},
    maintenanceMode: false,
  };
}

export async function updateBusinessSettings(
  settings: Omit<BusinessSettings, "id" | "updatedAt" | "updatedBy">,
  admin: AdminSession,
): Promise<void> {
  const db = getAdminDb();
  const ref = db.collection("settings").doc("business");
  const before = await ref.get();
  await ref.set(
    {
      ...settings,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    },
    { merge: true },
  );
  await writeAuditLog(
    admin.uid,
    "SETTINGS_UPDATED",
    "settings",
    "business",
    before.data() ?? null,
    settings,
  );
}

export async function listPublicPhoneModels(
  filters: CatalogueFilters = {},
): Promise<PaginatedResult<PhoneModel>> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, filters.pageSize ?? 12));
  let query: Query = getAdminDb()
    .collection("phoneModels")
    .where("published", "==", true);
  if (filters.brand) query = query.where("brand", "==", filters.brand);
  const snapshot = await query.limit(250).get();
  let models = snapshot.docs
    .map((doc) => withId<PhoneModel>(doc.id, doc.data()))
    .filter((model) => !model.archived);

  if (filters.search) {
    const needle = filters.search.toLowerCase().trim();
    models = models.filter(
      (model) =>
        model.name.toLowerCase().includes(needle) ||
        model.searchKeywords.some((keyword) =>
          keyword.toLowerCase().includes(needle),
        ),
    );
  }
  const condition = filters.condition;
  if (condition)
    models = models.filter((model) =>
      model.activeConditions.includes(condition),
    );
  const availability = filters.availability;
  if (availability)
    models = models.filter((model) =>
      model.activeAvailabilities.includes(availability),
    );
  const storage = filters.storage;
  if (storage)
    models = models.filter((model) =>
      model.activeStorageOptions.includes(storage),
    );
  const minPriceCents = filters.minPriceCents;
  if (minPriceCents !== undefined)
    models = models.filter((model) => model.maxPriceCents >= minPriceCents);
  const maxPriceCents = filters.maxPriceCents;
  if (maxPriceCents !== undefined)
    models = models.filter((model) => model.minPriceCents <= maxPriceCents);

  const conditionRank: Record<PhoneCondition, number> = {
    BOXED: 3,
    LIKE_NEW_99: 2,
    USED_90: 1,
  };
  switch (filters.sort) {
    case "PRICE_ASC":
      models.sort((a, b) => a.minPriceCents - b.minPriceCents);
      break;
    case "PRICE_DESC":
      models.sort((a, b) => b.maxPriceCents - a.maxPriceCents);
      break;
    case "NEWEST":
      models.sort(
        (a, b) => timestampMillis(b.createdAt) - timestampMillis(a.createdAt),
      );
      break;
    case "BEST_CONDITION":
      models.sort(
        (a, b) =>
          Math.max(
            ...b.activeConditions.map((condition) => conditionRank[condition]),
          ) -
          Math.max(
            ...a.activeConditions.map((condition) => conditionRank[condition]),
          ),
      );
      break;
    default:
      models.sort(
        (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
      );
  }

  const total = models.length;
  const start = (page - 1) * pageSize;
  return {
    items: models.slice(start, start + pageSize),
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

function timestampMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string") return new Date(value).getTime();
  return 0;
}

export async function getFeaturedModels(limit = 6): Promise<PhoneModel[]> {
  const snapshot = await getAdminDb()
    .collection("phoneModels")
    .where("published", "==", true)
    .where("featured", "==", true)
    .limit(limit)
    .get();
  return snapshot.docs
    .map((doc) => withId<PhoneModel>(doc.id, doc.data()))
    .filter((model) => !model.archived);
}

export async function getPhoneModelBySlug(
  slug: string,
): Promise<PhoneModel | null> {
  const snapshot = await getAdminDb()
    .collection("phoneModels")
    .where("slug", "==", slug)
    .where("published", "==", true)
    .limit(1)
    .get();
  const doc = snapshot.docs[0];
  if (!doc) return null;
  const model = withId<PhoneModel>(doc.id, doc.data());
  return model.archived ? null : model;
}

export async function getPhoneModelById(
  id: string,
): Promise<PhoneModel | null> {
  const doc = await getAdminDb().collection("phoneModels").doc(id).get();
  return doc.exists ? withId<PhoneModel>(doc.id, doc.data() ?? {}) : null;
}

export async function getOffersForModel(
  modelId: string,
  activeOnly = true,
): Promise<Offer[]> {
  let query: Query = getAdminDb()
    .collection("offers")
    .where("phoneModelId", "==", modelId);
  if (activeOnly) query = query.where("active", "==", true);
  const snapshot = await query.get();
  return snapshot.docs
    .map((doc) => withId<Offer>(doc.id, doc.data()))
    .sort((a, b) => a.priceCents - b.priceCents);
}

export async function getOfferById(id: string): Promise<Offer | null> {
  const doc = await getAdminDb().collection("offers").doc(id).get();
  return doc.exists ? withId<Offer>(doc.id, doc.data() ?? {}) : null;
}

export interface CreatePublicOrderInput {
  offerId: string;
  fullName: string;
  whatsappOriginal: string;
  whatsappNormalized: string;
  townOrArea: string;
  message?: string;
  idempotencyToken: string;
  ipAddress: string;
}

export interface PublicOrderResult {
  orderReference: string;
  whatsappMessage: string;
  whatsappNumber: string;
  duplicate: boolean;
}

export async function enforceOrderRateLimit(ipAddress: string): Promise<void> {
  const env = getServerEnv();
  const db = getAdminDb();
  const key = keyedHash(ipAddress || "unknown", env.IP_HASH_SECRET);
  const ref = db.collection("serverRateLimits").doc(`order_${key}`);
  const now = Date.now();
  const windowMs = env.ORDER_RATE_LIMIT_WINDOW_MINUTES * 60_000;

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.data() as
      { count?: number; windowStartedAt?: Timestamp } | undefined;
    const started = data?.windowStartedAt?.toMillis() ?? 0;
    const expired = now - started >= windowMs;
    const count = expired ? 0 : (data?.count ?? 0);
    if (count >= env.ORDER_RATE_LIMIT_MAX)
      throw new Error("ORDER_RATE_LIMITED");
    transaction.set(
      ref,
      {
        count: count + 1,
        windowStartedAt: expired
          ? Timestamp.fromMillis(now)
          : data?.windowStartedAt,
        expiresAt: Timestamp.fromMillis(now + windowMs * 2),
      },
      { merge: true },
    );
  });
}

export async function createOrGetPublicOrder(
  input: CreatePublicOrderInput,
): Promise<PublicOrderResult> {
  const db = getAdminDb();
  const settings = await getBusinessSettings();
  const idempotencyHash = sha256(input.idempotencyToken);
  const orderId = `public_${idempotencyHash.slice(0, 40)}`;
  const orderRef = db.collection("orders").doc(orderId);
  const offerRef = db.collection("offers").doc(input.offerId);

  return db.runTransaction(async (transaction) => {
    const existing = await transaction.get(orderRef);
    if (existing.exists) {
      const order = withId<Order>(existing.id, existing.data() ?? {});
      return {
        orderReference: order.orderReference,
        whatsappMessage: order.whatsappMessageText,
        whatsappNumber: settings.whatsappNumber,
        duplicate: true,
      };
    }

    const offerSnapshot = await transaction.get(offerRef);
    if (!offerSnapshot.exists) throw new Error("OFFER_NOT_FOUND");
    const offer = withId<Offer>(offerSnapshot.id, offerSnapshot.data() ?? {});
    if (!offer.active) throw new Error("OFFER_INACTIVE");
    if (offer.availability === "IN_STOCK" && (offer.stockQuantity ?? 0) < 1) {
      throw new Error("OFFER_OUT_OF_STOCK");
    }

    const modelRef = db.collection("phoneModels").doc(offer.phoneModelId);
    const modelSnapshot = await transaction.get(modelRef);
    if (!modelSnapshot.exists) throw new Error("MODEL_NOT_FOUND");
    const model = withId<PhoneModel>(
      modelSnapshot.id,
      modelSnapshot.data() ?? {},
    );
    if (!model.published || model.archived)
      throw new Error("MODEL_UNAVAILABLE");

    const depositPercentage =
      offer.depositPercentage || settings.depositPercentage;
    const depositAmountCents = calculateDepositCents(
      offer.priceCents,
      depositPercentage,
    );
    const balanceAmountCents = calculateBalanceCents(
      offer.priceCents,
      depositPercentage,
    );
    const orderReference = generateOrderReference();
    const whatsappMessage = generateWhatsAppMessage({
      orderReference,
      modelName: offer.modelName,
      storage: offer.storage,
      color: offer.color,
      condition: offer.condition,
      availability: offer.availability,
      priceCents: offer.priceCents,
      depositAmountCents,
      balanceAmountCents,
      customerName: input.fullName,
      normalizedPhone: input.whatsappNormalized,
      townOrArea: input.townOrArea,
    });

    const order: Omit<Order, "id" | "createdAt" | "updatedAt"> & {
      createdAt: FieldValue;
      updatedAt: FieldValue;
    } = {
      orderReference,
      customerName: input.fullName,
      customerWhatsAppOriginal: input.whatsappOriginal,
      customerWhatsAppNormalized: input.whatsappNormalized,
      townOrArea: input.townOrArea,
      optionalNotes: input.message,
      phoneModelId: offer.phoneModelId,
      offerId: offer.id,
      productSnapshot: buildProductSnapshot(offer, model.thumbnailUrl),
      priceCents: offer.priceCents,
      depositPercentage,
      depositAmountCents,
      balanceAmountCents,
      status: "NEW",
      depositStatus: "NOT_PAID",
      balanceStatus: "NOT_PAID",
      source: "STOREFRONT",
      whatsappMessageText: whatsappMessage,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdByIpHash: keyedHash(
        input.ipAddress || "unknown",
        getServerEnv().IP_HASH_SECRET,
      ),
      internalAdminNotes: "",
      idempotencyKeyHash: idempotencyHash,
    };
    transaction.create(orderRef, order);
    return {
      orderReference,
      whatsappMessage,
      whatsappNumber: settings.whatsappNumber,
      duplicate: false,
    };
  });
}

export interface AdminListOptions {
  search?: string;
  status?: string;
  depositStatus?: string;
  availability?: Availability;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
}

export async function listAdminModels(): Promise<PhoneModel[]> {
  const snapshot = await getAdminDb()
    .collection("phoneModels")
    .orderBy("sortOrder", "asc")
    .limit(500)
    .get();
  return snapshot.docs.map((doc) => withId<PhoneModel>(doc.id, doc.data()));
}

export async function listAdminOffers(modelId?: string): Promise<Offer[]> {
  let query: Query = getAdminDb().collection("offers");
  if (modelId) query = query.where("phoneModelId", "==", modelId);
  const snapshot = await query.limit(1000).get();
  return snapshot.docs
    .map((doc) => withId<Offer>(doc.id, doc.data()))
    .sort((a, b) => a.modelName.localeCompare(b.modelName));
}

export async function listAdminOrders(
  options: AdminListOptions = {},
): Promise<Order[]> {
  let query: Query = getAdminDb()
    .collection("orders")
    .orderBy("createdAt", "desc");
  if (options.status) query = query.where("status", "==", options.status);
  if (options.depositStatus)
    query = query.where("depositStatus", "==", options.depositStatus);
  if (options.dateFrom)
    query = query.where(
      "createdAt",
      ">=",
      Timestamp.fromDate(options.dateFrom),
    );
  if (options.dateTo)
    query = query.where("createdAt", "<=", Timestamp.fromDate(options.dateTo));
  const snapshot = await query
    .limit(Math.min(options.limit ?? 250, 1000))
    .get();
  let orders = snapshot.docs.map((doc) => withId<Order>(doc.id, doc.data()));
  if (options.availability)
    orders = orders.filter(
      (order) => order.productSnapshot.availability === options.availability,
    );
  if (options.search) {
    const needle = options.search.toLowerCase().trim();
    orders = orders.filter(
      (order) =>
        order.orderReference.toLowerCase().includes(needle) ||
        order.customerName.toLowerCase().includes(needle) ||
        order.customerWhatsAppNormalized.includes(needle),
    );
  }
  return orders;
}

export async function getOrderById(id: string): Promise<Order | null> {
  const doc = await getAdminDb().collection("orders").doc(id).get();
  return doc.exists ? withId<Order>(doc.id, doc.data() ?? {}) : null;
}

export async function createPhoneModel(
  data: Omit<
    PhoneModel,
    | "id"
    | "createdAt"
    | "updatedAt"
    | "createdBy"
    | "updatedBy"
    | "minPriceCents"
    | "maxPriceCents"
    | "activeConditions"
    | "activeAvailabilities"
    | "activeStorageOptions"
  >,
  admin: AdminSession,
): Promise<string> {
  const db = getAdminDb();
  const ref = db.collection("phoneModels").doc();
  const duplicateSlug = await db
    .collection("phoneModels")
    .where("slug", "==", data.slug)
    .limit(1)
    .get();
  if (!duplicateSlug.empty) throw new Error("MODEL_SLUG_EXISTS");
  const payload = {
    ...data,
    minPriceCents: 0,
    maxPriceCents: 0,
    activeConditions: [],
    activeAvailabilities: [],
    activeStorageOptions: [],
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    createdBy: admin.uid,
    updatedBy: admin.uid,
  };
  await ref.create(payload);
  await writeAuditLog(
    admin.uid,
    "MODEL_CREATED",
    "phoneModel",
    ref.id,
    null,
    summarize(payload),
  );
  return ref.id;
}

export async function updatePhoneModel(
  id: string,
  data: Partial<Omit<PhoneModel, "id" | "createdAt" | "createdBy">>,
  admin: AdminSession,
): Promise<void> {
  const db = getAdminDb();
  const ref = db.collection("phoneModels").doc(id);
  const before = await ref.get();
  if (!before.exists) throw new Error("MODEL_NOT_FOUND");
  if (data.slug && data.slug !== before.data()?.slug) {
    const duplicate = await db
      .collection("phoneModels")
      .where("slug", "==", data.slug)
      .limit(1)
      .get();
    if (!duplicate.empty && duplicate.docs[0]?.id !== id)
      throw new Error("MODEL_SLUG_EXISTS");
  }
  await ref.update({
    ...data,
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: admin.uid,
  });
  await writeAuditLog(
    admin.uid,
    "MODEL_UPDATED",
    "phoneModel",
    id,
    summarize(before.data()),
    summarize(data),
  );
}

export async function archiveOrDeletePhoneModel(
  id: string,
  admin: AdminSession,
): Promise<"ARCHIVED" | "DELETED"> {
  const db = getAdminDb();
  const ref = db.collection("phoneModels").doc(id);
  const [model, orderQuery] = await Promise.all([
    ref.get(),
    db.collection("orders").where("phoneModelId", "==", id).limit(1).get(),
  ]);
  if (!model.exists) throw new Error("MODEL_NOT_FOUND");
  if (!orderQuery.empty) {
    await ref.update({
      archived: true,
      published: false,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    });
    await writeAuditLog(
      admin.uid,
      "MODEL_ARCHIVED",
      "phoneModel",
      id,
      summarize(model.data()),
      { archived: true },
    );
    return "ARCHIVED";
  }
  const offers = await db
    .collection("offers")
    .where("phoneModelId", "==", id)
    .get();
  const batch = db.batch();
  offers.docs.forEach((doc) => batch.delete(doc.ref));
  batch.delete(ref);
  await batch.commit();
  await writeAuditLog(
    admin.uid,
    "MODEL_DELETED",
    "phoneModel",
    id,
    summarize(model.data()),
    null,
  );
  return "DELETED";
}

export async function createOffer(
  data: Omit<
    Offer,
    | "id"
    | "brand"
    | "modelName"
    | "modelSlug"
    | "depositAmountCents"
    | "balanceAmountCents"
    | "createdAt"
    | "updatedAt"
    | "createdBy"
    | "updatedBy"
  >,
  admin: AdminSession,
): Promise<string> {
  const db = getAdminDb();
  const model = await getPhoneModelById(data.phoneModelId);
  if (!model) throw new Error("MODEL_NOT_FOUND");
  const ref = db.collection("offers").doc();
  const payload = {
    ...data,
    brand: model.brand,
    modelName: model.name,
    modelSlug: model.slug,
    depositAmountCents: calculateDepositCents(
      data.priceCents,
      data.depositPercentage,
    ),
    balanceAmountCents: calculateBalanceCents(
      data.priceCents,
      data.depositPercentage,
    ),
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    createdBy: admin.uid,
    updatedBy: admin.uid,
  };
  await ref.create(payload);
  await syncModelOfferSummary(data.phoneModelId, admin.uid);
  await writeAuditLog(
    admin.uid,
    "OFFER_CREATED",
    "offer",
    ref.id,
    null,
    summarize(payload),
  );
  return ref.id;
}

export async function updateOffer(
  id: string,
  data: Partial<
    Omit<
      Offer,
      "id" | "createdAt" | "createdBy" | "brand" | "modelName" | "modelSlug"
    >
  >,
  admin: AdminSession,
): Promise<void> {
  const db = getAdminDb();
  const ref = db.collection("offers").doc(id);
  const before = await ref.get();
  if (!before.exists) throw new Error("OFFER_NOT_FOUND");
  const beforeData = withId<Offer>(before.id, before.data() ?? {});
  const price = data.priceCents ?? beforeData.priceCents;
  const percentage = data.depositPercentage ?? beforeData.depositPercentage;
  const payload = {
    ...data,
    depositAmountCents: calculateDepositCents(price, percentage),
    balanceAmountCents: calculateBalanceCents(price, percentage),
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: admin.uid,
  };
  await ref.update(payload);
  await syncModelOfferSummary(beforeData.phoneModelId, admin.uid);
  await writeAuditLog(
    admin.uid,
    "OFFER_UPDATED",
    "offer",
    id,
    summarize(beforeData),
    summarize(payload),
  );
}

export async function deleteOffer(
  id: string,
  admin: AdminSession,
): Promise<void> {
  const db = getAdminDb();
  const ref = db.collection("offers").doc(id);
  const before = await ref.get();
  if (!before.exists) throw new Error("OFFER_NOT_FOUND");
  const offer = withId<Offer>(before.id, before.data() ?? {});
  const orderQuery = await db
    .collection("orders")
    .where("offerId", "==", id)
    .limit(1)
    .get();
  if (!orderQuery.empty) {
    await ref.update({
      active: false,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    });
    await writeAuditLog(
      admin.uid,
      "OFFER_DEACTIVATED",
      "offer",
      id,
      summarize(offer),
      { active: false },
    );
  } else {
    await ref.delete();
    await writeAuditLog(
      admin.uid,
      "OFFER_DELETED",
      "offer",
      id,
      summarize(offer),
      null,
    );
  }
  await syncModelOfferSummary(offer.phoneModelId, admin.uid);
}

export async function syncModelOfferSummary(
  modelId: string,
  adminUid: string,
): Promise<void> {
  const offers = await getOffersForModel(modelId, true);
  const modelRef = getAdminDb().collection("phoneModels").doc(modelId);
  const prices = offers.map((offer) => offer.priceCents);
  await modelRef.update({
    minPriceCents: prices.length ? Math.min(...prices) : 0,
    maxPriceCents: prices.length ? Math.max(...prices) : 0,
    activeConditions: uniqueStrings(offers.map((offer) => offer.condition)),
    activeAvailabilities: uniqueStrings(
      offers.map((offer) => offer.availability),
    ),
    activeStorageOptions: uniqueStrings(offers.map((offer) => offer.storage)),
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: adminUid,
  });
}

export async function updateOrder(
  id: string,
  updates: Partial<Order>,
  admin: AdminSession,
): Promise<void> {
  const db = getAdminDb();
  const ref = db.collection("orders").doc(id);
  const before = await ref.get();
  if (!before.exists) throw new Error("ORDER_NOT_FOUND");
  const payload: Record<string, unknown> = {
    ...updates,
    updatedAt: FieldValue.serverTimestamp(),
  };
  if (updates.depositStatus === "PAID" && !updates.depositConfirmedAt)
    payload.depositConfirmedAt = FieldValue.serverTimestamp();
  if (updates.balanceStatus === "PAID" && !updates.balanceConfirmedAt)
    payload.balanceConfirmedAt = FieldValue.serverTimestamp();
  await ref.update(payload);
  await writeAuditLog(
    admin.uid,
    "ORDER_UPDATED",
    "order",
    id,
    summarize(before.data()),
    summarize(updates),
  );
}

export async function getDashboardSummary() {
  const [orders, models, offers] = await Promise.all([
    listAdminOrders({ limit: 500 }),
    listAdminModels(),
    listAdminOffers(),
  ]);
  const countStatus = (status: string) =>
    orders.filter((order) => order.status === status).length;
  return {
    newOrders: countStatus("NEW"),
    awaitingDeposit: countStatus("AWAITING_DEPOSIT"),
    paidDeposit: orders.filter((order) => order.depositStatus === "PAID")
      .length,
    inTransit: countStatus("IN_TRANSIT"),
    readyForCollection: countStatus("READY_FOR_COLLECTION"),
    completed: countStatus("COMPLETED"),
    activeModels: models.filter((model) => model.published && !model.archived)
      .length,
    activeOffers: offers.filter((offer) => offer.active).length,
    inStockInventory: offers
      .filter((offer) => offer.active && offer.availability === "IN_STOCK")
      .reduce((sum, offer) => sum + (offer.stockQuantity ?? 0), 0),
    recentOrders: orders.slice(0, 8),
    lowStockOffers: offers.filter(
      (offer) =>
        offer.active &&
        offer.availability === "IN_STOCK" &&
        (offer.stockQuantity ?? 0) <= 2,
    ),
  };
}

export async function listAuditLogs(limit = 200): Promise<AuditLog[]> {
  const snapshot = await getAdminDb()
    .collection("auditLogs")
    .orderBy("timestamp", "desc")
    .limit(limit)
    .get();
  return snapshot.docs.map((doc) => withId<AuditLog>(doc.id, doc.data()));
}

export async function writeAuditLog(
  administratorId: string,
  action: string,
  resourceType: string,
  resourceId: string,
  beforeSummary: Record<string, unknown> | null,
  afterSummary: Record<string, unknown> | null,
): Promise<void> {
  await getAdminDb().collection("auditLogs").add({
    administratorId,
    action,
    resourceType,
    resourceId,
    beforeSummary,
    afterSummary,
    timestamp: FieldValue.serverTimestamp(),
  });
}

function summarize(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, unknown>;
  const allowed = [
    "name",
    "slug",
    "brand",
    "published",
    "featured",
    "archived",
    "storage",
    "color",
    "condition",
    "availability",
    "priceCents",
    "active",
    "status",
    "depositStatus",
    "balanceStatus",
    "businessName",
    "depositPercentage",
  ];
  return Object.fromEntries(
    allowed.filter((key) => key in source).map((key) => [key, source[key]]),
  );
}

export type { DecodedIdToken };

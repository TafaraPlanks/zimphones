import { z } from "zod";
import {
  AVAILABILITIES,
  BALANCE_STATUSES,
  BRANDS,
  CONDITIONS,
  DEPOSIT_STATUSES,
  ORDER_STATUSES,
} from "@zimphones/types";

const cleanText = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .transform((value) => value.replace(/[<>]/g, ""));

export const phoneColorSchema = z.object({
  name: cleanText(40),
  hex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
});

export const catalogueImageSchema = z.object({
  url: z.string().min(1),
  storagePath: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  thumbnailStoragePath: z.string().optional(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  sizeBytes: z.number().int().nonnegative().optional(),
  alt: cleanText(160),
  sortOrder: z.number().int().min(0).max(2),
});

export const phoneModelInputSchema = z.object({
  brand: z.enum(BRANDS),
  name: cleanText(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  series: cleanText(80),
  modelNumber: z.string().trim().max(80).optional().or(z.literal("")),
  shortDescription: cleanText(240),
  fullDescription: cleanText(5000),
  specifications: z.record(
    z.string().trim().min(1).max(80),
    z.string().trim().min(1).max(200),
  ),
  availableColors: z.array(phoneColorSchema).min(1).max(20),
  imageSet: z.array(catalogueImageSchema).max(3),
  thumbnailUrl: z.string().min(1),
  imageAltText: cleanText(160),
  featured: z.boolean(),
  published: z.boolean(),
  archived: z.boolean().optional().default(false),
  searchKeywords: z.array(z.string().trim().min(1).max(60)).max(40),
  seoTitle: cleanText(70),
  seoDescription: cleanText(170),
  sortOrder: z.number().int().min(0).max(100000),
});

export const offerInputSchema = z
  .object({
    phoneModelId: z.string().min(1),
    storage: cleanText(30),
    color: cleanText(40),
    condition: z.enum(CONDITIONS),
    availability: z.enum(AVAILABILITIES),
    priceCents: z.number().int().min(100),
    depositPercentage: z.number().int().min(1).max(100).default(60),
    stockQuantity: z.number().int().min(0).optional(),
    estimatedDeliveryMinDays: z.number().int().min(1).max(365).optional(),
    estimatedDeliveryMaxDays: z.number().int().min(1).max(365).optional(),
    warrantyDays: z.number().int().min(0).max(730),
    notes: z
      .string()
      .trim()
      .max(1000)
      .transform((value) => value.replace(/[<>]/g, "")),
    active: z.boolean(),
  })
  .superRefine((offer, context) => {
    if (offer.availability === "IN_STOCK") {
      if (offer.stockQuantity === undefined || offer.stockQuantity < 0) {
        context.addIssue({
          code: "custom",
          path: ["stockQuantity"],
          message: "Stock quantity is required for an in-stock offer.",
        });
      }
      if (
        offer.estimatedDeliveryMinDays !== undefined ||
        offer.estimatedDeliveryMaxDays !== undefined
      ) {
        context.addIssue({
          code: "custom",
          path: ["estimatedDeliveryMinDays"],
          message: "Delivery days are only used for China orders.",
        });
      }
    }

    if (offer.availability === "ORDER_FROM_CHINA") {
      if (offer.stockQuantity !== undefined) {
        context.addIssue({
          code: "custom",
          path: ["stockQuantity"],
          message: "Stock quantity must be omitted for China orders.",
        });
      }
      if (
        offer.estimatedDeliveryMinDays === undefined ||
        offer.estimatedDeliveryMaxDays === undefined
      ) {
        context.addIssue({
          code: "custom",
          path: ["estimatedDeliveryMinDays"],
          message: "A delivery range is required for China orders.",
        });
      } else if (
        offer.estimatedDeliveryMinDays > offer.estimatedDeliveryMaxDays
      ) {
        context.addIssue({
          code: "custom",
          path: ["estimatedDeliveryMaxDays"],
          message: "Maximum delivery days must be at least the minimum.",
        });
      }
    }
  });

export const publicOrderInputSchema = z.object({
  offerId: z.string().min(1).max(200),
  fullName: cleanText(100),
  whatsappNumber: z.string().trim().min(9).max(20),
  townOrArea: cleanText(100),
  message: z
    .string()
    .trim()
    .max(500)
    .transform((value) => value.replace(/[<>]/g, ""))
    .optional(),
  acceptedTerms: z.literal(true, {
    error: "You must accept the ordering, deposit and privacy terms.",
  }),
  honeypot: z.string().max(0),
  idempotencyToken: z.uuid(),
});

export const adminOrderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  depositStatus: z.enum(DEPOSIT_STATUSES).optional(),
  depositTransactionReference: z.string().trim().max(100).optional(),
  balanceStatus: z.enum(BALANCE_STATUSES).optional(),
  balanceTransactionReference: z.string().trim().max(100).optional(),
  internalAdminNotes: z
    .string()
    .trim()
    .max(5000)
    .transform((value) => value.replace(/[<>]/g, ""))
    .optional(),
});

export const businessSettingsSchema = z.object({
  businessName: cleanText(100),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{8,15}$/),
  supportEmail: z.email(),
  depositPercentage: z.number().int().min(1).max(100),
  currency: z.literal("USD"),
  defaultWarrantyDays: z.number().int().min(0).max(730),
  inStockMessage: cleanText(500),
  orderFromChinaMessage: cleanText(500),
  catalogueImageDisclaimer: cleanText(1000),
  collectionInstructions: cleanText(2000),
  socialLinks: z.object({
    facebook: z.url().optional().or(z.literal("")),
    instagram: z.url().optional().or(z.literal("")),
    tiktok: z.url().optional().or(z.literal("")),
    x: z.url().optional().or(z.literal("")),
  }),
  maintenanceMode: z.boolean(),
});

export type PhoneModelInput = z.infer<typeof phoneModelInputSchema>;
export type OfferInput = z.infer<typeof offerInputSchema>;
export type PublicOrderInput = z.infer<typeof publicOrderInputSchema>;
export type AdminOrderUpdate = z.infer<typeof adminOrderUpdateSchema>;
export type BusinessSettingsInput = z.infer<typeof businessSettingsSchema>;

export {
  parsePublicEnv,
  parseServerEnv,
  publicEnvSchema,
  serverEnvSchema,
} from "./env";

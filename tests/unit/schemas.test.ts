import { describe, expect, it } from "vitest";
import {
  offerInputSchema,
  parsePublicEnv,
  parseServerEnv,
} from "../../packages/schemas/src/index";

const commonOffer = {
  phoneModelId: "model-1",
  storage: "256GB",
  color: "Black",
  condition: "LIKE_NEW_99" as const,
  priceCents: 85000,
  depositPercentage: 60,
  warrantyDays: 90,
  notes: "Sample offer",
  active: true,
};

describe("conditional offer validation", () => {
  it("accepts a valid in-stock offer", () => {
    const result = offerInputSchema.safeParse({
      ...commonOffer,
      availability: "IN_STOCK",
      stockQuantity: 3,
    });
    expect(result.success).toBe(true);
  });

  it("rejects in-stock offers without stock quantity", () => {
    const result = offerInputSchema.safeParse({
      ...commonOffer,
      availability: "IN_STOCK",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a China-order offer with a valid delivery range", () => {
    const result = offerInputSchema.safeParse({
      ...commonOffer,
      availability: "ORDER_FROM_CHINA",
      estimatedDeliveryMinDays: 14,
      estimatedDeliveryMaxDays: 21,
    });
    expect(result.success).toBe(true);
  });

  it("rejects a reversed China-order delivery range", () => {
    const result = offerInputSchema.safeParse({
      ...commonOffer,
      availability: "ORDER_FROM_CHINA",
      estimatedDeliveryMinDays: 30,
      estimatedDeliveryMaxDays: 14,
    });
    expect(result.success).toBe(false);
  });
});

describe("environment validation", () => {
  it("parses public environment configuration", () => {
    const result = parsePublicEnv({
      NEXT_PUBLIC_FIREBASE_API_KEY: "test-api-key",
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo.firebaseapp.com",
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-zimphones",
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "demo-zimphones.firebasestorage.app",
      NEXT_PUBLIC_FIREBASE_APP_ID: "1:123:web:abc",
      NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY: "site-key",
      NEXT_PUBLIC_WHATSAPP_NUMBER: "8613260050047",
      NEXT_PUBLIC_STOREFRONT_URL: "http://localhost:3000",
      NEXT_PUBLIC_ADMIN_URL: "http://localhost:3001",
      NEXT_PUBLIC_USE_FIREBASE_EMULATORS: "true",
    });
    expect(result.NEXT_PUBLIC_USE_FIREBASE_EMULATORS).toBe(true);
  });

  it("rejects missing public configuration", () => {
    expect(() => parsePublicEnv({})).toThrow();
  });

  it("normalizes escaped newlines in the Admin private key", () => {
    const privateKey = `-----BEGIN PRIVATE KEY-----\\n${"a".repeat(80)}\\n-----END PRIVATE KEY-----`;
    const result = parseServerEnv({
      NODE_ENV: "test",
      APP_ENV: "test",
      FIREBASE_PROJECT_ID: "demo-zimphones",
      FIREBASE_ADMIN_CLIENT_EMAIL:
        "firebase-admin@example.iam.gserviceaccount.com",
      FIREBASE_ADMIN_PRIVATE_KEY: privateKey,
      FIREBASE_STORAGE_BUCKET: "demo-zimphones.firebasestorage.app",
      SESSION_COOKIE_SECRET: "s".repeat(32),
      IP_HASH_SECRET: "i".repeat(32),
      APP_CHECK_ENFORCEMENT: "false",
      STOREFRONT_URL: "http://localhost:3000",
      ADMIN_URL: "http://localhost:3001",
      USE_FIREBASE_EMULATORS: "true",
    });
    expect(result.FIREBASE_ADMIN_PRIVATE_KEY).toContain("\n");
    expect(result.USE_FIREBASE_EMULATORS).toBe(true);
  });
});

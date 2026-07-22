import { z } from "zod";

const booleanString = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY: z.string().min(1),
  NEXT_PUBLIC_WHATSAPP_NUMBER: z.string().regex(/^\d{8,15}$/),
  NEXT_PUBLIC_STOREFRONT_URL: z.url(),
  NEXT_PUBLIC_ADMIN_URL: z.url(),
  NEXT_PUBLIC_USE_FIREBASE_EMULATORS: booleanString.optional().default(false),
  NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST: z.string().optional(),
  NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST: z.string().optional(),
  NEXT_PUBLIC_BRAND_ACCENT: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#0f766e"),
});

export const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  APP_ENV: z.enum(["development", "test", "production"]).default("development"),
  FIREBASE_PROJECT_ID: z.string().min(1),
  FIREBASE_ADMIN_CLIENT_EMAIL: z.email(),
  FIREBASE_ADMIN_PRIVATE_KEY: z.string().min(50),
  FIREBASE_STORAGE_BUCKET: z.string().min(1),
  SESSION_COOKIE_SECRET: z.string().min(32),
  IP_HASH_SECRET: z.string().min(32),
  SESSION_COOKIE_NAME: z.string().min(1).default("zimphones_admin_session"),
  SESSION_DURATION_DAYS: z.coerce.number().int().min(1).max(14).default(5),
  ORDER_RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(100).default(5),
  ORDER_RATE_LIMIT_WINDOW_MINUTES: z.coerce
    .number()
    .int()
    .min(1)
    .max(1440)
    .default(15),
  APP_CHECK_ENFORCEMENT: booleanString,
  STOREFRONT_URL: z.url(),
  ADMIN_URL: z.url(),
  USE_FIREBASE_EMULATORS: booleanString.optional().default(false),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parsePublicEnv(
  input: Record<string, string | undefined>,
): PublicEnv {
  return publicEnvSchema.parse(input);
}

export function parseServerEnv(
  input: Record<string, string | undefined>,
): ServerEnv {
  const parsed = serverEnvSchema.parse(input);
  return {
    ...parsed,
    FIREBASE_ADMIN_PRIVATE_KEY: parsed.FIREBASE_ADMIN_PRIVATE_KEY.replace(
      /\\n/g,
      "\n",
    ),
  };
}

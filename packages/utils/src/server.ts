import { createHash, createHmac, randomBytes } from "node:crypto";

export function generateOrderReference(
  now = new Date(),
  entropy?: Uint8Array,
): string {
  const date = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    String(now.getUTCDate()).padStart(2, "0"),
  ].join("");
  const bytes = entropy ?? randomBytes(4);
  const token = Buffer.from(bytes).toString("hex").slice(0, 6).toUpperCase();
  return `ZP-${date}-${token}`;
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function keyedHash(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

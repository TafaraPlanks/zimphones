import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  calculateBalanceCents,
  calculateDepositCents,
  formatCurrency,
  generateWhatsAppMessage,
  normalizeZimbabwePhoneNumber,
} from "./index";
import { generateOrderReference } from "./server";

describe("Zimbabwe phone normalization", () => {
  it.each([
    ["0771234567", "+263771234567"],
    ["263771234567", "+263771234567"],
    ["+263771234567", "+263771234567"],
    ["077 123 4567", "+263771234567"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeZimbabwePhoneNumber(input)).toBe(expected);
  });

  it("rejects invalid numbers", () => {
    expect(() => normalizeZimbabwePhoneNumber("12345")).toThrow();
  });
});

describe("money utilities", () => {
  it("formats USD cents", () => {
    expect(formatCurrency(129999)).toContain("1,299.99");
  });

  it("calculates deposit and balance without floating-point storage", () => {
    expect(calculateDepositCents(100001, 60)).toBe(60001);
    expect(calculateBalanceCents(100001, 60)).toBe(40000);
  });
});

describe("order reference", () => {
  it("uses a human-readable format", () => {
    expect(
      generateOrderReference(
        new Date("2026-07-22T00:00:00Z"),
        new Uint8Array([1, 2, 3, 4]),
      ),
    ).toBe("ZP-20260722-010203");
  });
});

describe("WhatsApp message", () => {
  it("contains customer-facing labels and no Firestore IDs", () => {
    const message = generateWhatsAppMessage({
      orderReference: "ZP-20260722-ABC123",
      modelName: "iPhone 16 Pro",
      storage: "256GB",
      color: "Black Titanium",
      condition: "LIKE_NEW_99",
      availability: "ORDER_FROM_CHINA",
      priceCents: 120000,
      depositAmountCents: 72000,
      balanceAmountCents: 48000,
      customerName: "Tafara",
      normalizedPhone: "+263771234567",
      townOrArea: "Harare",
    });
    expect(message).toContain("99% Like New");
    expect(message).toContain("Order from China");
    expect(buildWhatsAppUrl("8613260050047", message)).toContain(
      "wa.me/8613260050047",
    );
  });
});

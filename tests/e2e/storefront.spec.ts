import { expect, test } from "@playwright/test";

/**
 * These tests target local Firebase emulators seeded with `pnpm seed`.
 * They never point at production data.
 */
test.describe("public storefront", () => {
  test("browses, filters and opens a product", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Buy phones in Zimbabwe",
    );

    await page
      .getByRole("link", { name: /Browse iPhones/i })
      .first()
      .click();
    await expect(page).toHaveURL(/apple-iphones/);

    await page.goto("/shop");
    await page.getByLabel("Brand").selectOption("APPLE");
    await page.getByRole("button", { name: /Apply filters/i }).click();
    await expect(page).toHaveURL(/brand=APPLE/);

    const firstPhone = page.getByRole("link", { name: /View phone/i }).first();
    await expect(firstPhone).toBeVisible();
    await firstPhone.click();
    await expect(
      page.getByRole("heading", { name: /Available offers/i }),
    ).toBeVisible();
  });

  test("prevents invalid order submission", async ({ page }) => {
    await page.goto("/shop");
    await page
      .getByRole("link", { name: /View phone/i })
      .first()
      .click();
    await page
      .getByRole("button", { name: /Order this offer/i })
      .first()
      .click();
    await page
      .getByRole("button", { name: /Create order and open WhatsApp/i })
      .click();
    await expect(page.getByText(/Enter your full name/i)).toBeVisible();
  });

  test("submits a valid order and provides the WhatsApp fallback", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.open = () => null;
    });
    await page.goto("/shop");
    await page
      .getByRole("link", { name: /View phone/i })
      .first()
      .click();
    await page
      .getByRole("button", { name: /Order this offer/i })
      .first()
      .click();

    await page.getByLabel("Full name").fill("Emulator Customer");
    await page.getByLabel("WhatsApp phone number").fill("0771234567");
    await page.getByLabel("Zimbabwe town or area").fill("Harare");
    await page.getByRole("checkbox").check();
    await page
      .getByRole("button", { name: /Create order and open WhatsApp/i })
      .click();

    await expect(page).toHaveURL(/order-confirmation\?ref=ZP-/);
    await expect(
      page.getByRole("heading", { name: /Your order has been created/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Open WhatsApp again/i }),
    ).toHaveAttribute("href", /wa\.me/);
  });
});

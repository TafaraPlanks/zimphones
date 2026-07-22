import { expect, test, type Page } from "@playwright/test";

const adminUrl = process.env.E2E_ADMIN_URL ?? "http://127.0.0.1:3001";
const storefrontUrl = process.env.E2E_STOREFRONT_URL ?? "http://127.0.0.1:3000";
const hasAdminCredentials = Boolean(
  process.env.E2E_ADMIN_EMAIL && process.env.E2E_ADMIN_PASSWORD,
);

async function signIn(page: Page) {
  await page.goto(`${adminUrl}/login`);
  await page.getByLabel("Email").fill(process.env.E2E_ADMIN_EMAIL!);
  await page.getByLabel("Password").fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: /Sign in securely/i }).click();
  await expect(page).toHaveURL(`${adminUrl}/`);
}

async function createPublicOrder(page: Page): Promise<string> {
  await page.addInitScript(() => {
    window.open = () => null;
  });
  await page.goto(`${storefrontUrl}/shop`);
  await page
    .getByRole("link", { name: /View phone/i })
    .first()
    .click();
  await page
    .getByRole("button", { name: /Order this offer/i })
    .first()
    .click();
  await page.getByLabel("Full name").fill("Admin E2E Customer");
  await page.getByLabel("WhatsApp phone number").fill("0712345678");
  await page.getByLabel("Zimbabwe town or area").fill("Chivhu");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: /Create order and open WhatsApp/i })
    .click();
  await expect(page).toHaveURL(/order-confirmation\?ref=ZP-/);
  return new URL(page.url()).searchParams.get("ref")!;
}

test.describe("administrator security", () => {
  test("redirects an unauthenticated visitor away from a protected route", async ({
    page,
  }) => {
    await page.goto(`${adminUrl}/orders`);
    await expect(page).toHaveURL(/\/login/);
  });

  test("shows the administrator login and forgot-password flow", async ({
    page,
  }) => {
    await page.goto(`${adminUrl}/login`);
    await expect(
      page.getByRole("heading", { name: /Administrator sign in/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Forgot password/i }).click();
    await expect(
      page.getByRole("heading", { name: /Reset your password/i }),
    ).toBeVisible();
  });
});

test.describe("authenticated administrator workflows", () => {
  test.skip(!hasAdminCredentials, "Set emulator-only E2E admin credentials.");
  test.describe.configure({ mode: "serial" });

  test("logs in and creates a phone model", async ({ page }) => {
    await signIn(page);
    await page.goto(`${adminUrl}/models/new`);
    const suffix = Date.now();
    const name = `E2E iPhone ${suffix}`;

    await page.getByLabel("Brand").selectOption("APPLE");
    await page.getByLabel("Model name").fill(name);
    await page.getByLabel("URL slug").fill(`e2e-iphone-${suffix}`);
    await page.getByLabel("Series").fill("E2E Series");
    await page
      .getByLabel("Short description")
      .fill("Emulator-only test model.");
    await page
      .getByLabel("Full description")
      .fill("This model exists only in the Firebase emulator test dataset.");
    await page
      .getByLabel("Specifications (one Key: Value per line)")
      .fill("Display: Test OLED\nChip: Test chip");
    await page
      .getByLabel("Colours (one per line: Name|#hex)")
      .fill("Black|#111111");
    await page
      .getByLabel("Search keywords (comma-separated)")
      .fill("e2e, iphone, test");
    await page.getByLabel("SEO title").fill(`${name} | ZimPhones`);
    await page
      .getByLabel("SEO description")
      .fill("Emulator-only product created by Playwright.");
    await page.getByText("Published publicly").click();
    await page.getByRole("button", { name: /Save model/i }).click();

    await expect(page).toHaveURL(`${adminUrl}/models`);
    await expect(page.getByText(name)).toBeVisible();
  });

  test("creates a valid offer", async ({ page }) => {
    await signIn(page);
    await page.goto(`${adminUrl}/offers/new`);
    await page.getByLabel("Storage").fill("256GB");
    await page.getByLabel("Colour").fill("Black");
    await page.getByLabel("Condition").selectOption("LIKE_NEW_99");
    await page.getByLabel("Availability").selectOption("IN_STOCK");
    await page.getByLabel("Price (USD)").fill("799");
    await page.getByLabel("Deposit percentage").fill("60");
    await page.getByLabel("Warranty days").fill("90");
    await page.getByLabel("Stock quantity").fill("2");
    await page.getByLabel("Offer notes").fill("E2E emulator offer.");
    await page.getByRole("button", { name: /Save offer/i }).click();

    await expect(page).toHaveURL(`${adminUrl}/offers`);
    await expect(page.getByText("256GB").first()).toBeVisible();
  });

  test("updates an order status without changing its snapshot", async ({
    page,
  }) => {
    const reference = await createPublicOrder(page);
    await signIn(page);
    await page.goto(
      `${adminUrl}/orders?search=${encodeURIComponent(reference)}`,
    );
    await page.getByRole("link", { name: reference }).click();

    const originalProductText = await page
      .getByText(/Storage:/i)
      .first()
      .textContent();
    await page.getByLabel("Order status").selectOption("CONTACTED");
    await page
      .getByLabel("Internal administrator notes")
      .fill("Contacted during emulator E2E test.");
    await page.getByRole("button", { name: /Save order update/i }).click();
    await expect(page.getByLabel("Order status")).toHaveValue("CONTACTED");
    await expect(page.getByText(originalProductText ?? "")).toBeVisible();
  });
});

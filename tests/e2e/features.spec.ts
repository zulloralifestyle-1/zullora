import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.context().addCookies([{ name: "mt_consent", value: "essential", url: "http://localhost:3100" }]);
});

test("contact form sends a message", async ({ page }) => {
  await page.goto("/contact");
  await page.locator("#c-name").fill("E2E Visitor");
  await page.locator("#c-email").fill("e2e-visitor@example.test");
  await page.locator("#c-message").fill("This is an automated test message.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Thank you" })).toBeVisible();
});

test("newsletter sign-up confirms", async ({ page }) => {
  await page.goto("/");
  await page.locator("#nl-footer").fill(`e2e-${Date.now()}@example.test`);
  await page.getByRole("contentinfo").getByRole("button", { name: /subscribe/i }).click();
  await expect(page.getByText(/you're on the list/i)).toBeVisible();
});

test("wishlist saves a product", async ({ page }) => {
  await page.goto("/product/zullora-imagination");
  await page.getByRole("button", { name: "Save to wishlist" }).click();
  await expect(page.getByRole("button", { name: "Remove from wishlist" })).toBeVisible();
  await page.goto("/wishlist");
  await expect(page.getByRole("main").getByText("Zullora Imagination Eau de Parfum 50ml").first()).toBeVisible();
});

test("every admin section loads without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()} ${e.message}`));
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("e2e-admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const sections = ["audit-log", "banners/new", "blog", "brands", "categories", "coupons", "customers", "homepage", "inventory", "messages", "orders", "pages", "products", "products/new", "reports", "reviews", "settings", "testimonials", "users"];
  for (const section of sections) {
    const res = await page.goto(`/admin/${section}`);
    expect(res?.status(), section).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }).first(), section).toBeVisible();
  }
  expect(errors, errors.join("\n")).toHaveLength(0);
});

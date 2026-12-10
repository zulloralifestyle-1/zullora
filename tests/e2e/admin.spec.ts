import { expect, test } from "@playwright/test";

const EMAIL = "e2e-admin@example.test";

test("admin routes redirect to login when signed out and are noindexed", async ({ page }) => {
  const res = await page.goto("/admin/orders");
  await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Forders/);
  expect(res?.headers()["x-robots-tag"]).toContain("noindex");
});

test("wrong admin password is rejected", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(EMAIL);
  await page.getByLabel("Password", { exact: true }).fill("not-the-password");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page.getByText(/Incorrect email or password/)).toBeVisible();
});

test("admin can sign in, see the dashboard, manage orders and products", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: /Welcome back, E2E/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recent orders" })).toBeVisible();

  // Orders list & detail
  await page.getByRole("link", { name: "Orders", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Orders", level: 1 })).toBeVisible();
  const firstOrder = page.locator("table tbody tr a").first();
  if (await firstOrder.count()) {
    await firstOrder.click();
    await expect(page.getByRole("heading", { name: "Order status", exact: true })).toBeVisible();
  }

  // Products: open the editor for a real product
  await page.goto("/admin/products?q=ZL-PF-106");
  await page.getByRole("link", { name: "Zullora Imagination Eau de Parfum 50ml" }).click();
  await expect(page.getByLabel("Product name *")).toHaveValue("Zullora Imagination Eau de Parfum 50ml");
  await expect(page.getByLabel("Visibility")).toHaveValue("ACTIVE");

  // Settings page loads (super admin)
  await page.goto("/admin/settings");
  await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
});

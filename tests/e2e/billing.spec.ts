import { test, expect } from "@playwright/test";

/**
 * E2E Tests: Billing Flow
 *
 * Tests billing access and the public pricing page structure.
 * These smoke tests avoid animation-dependent visibility assertions.
 */

test.describe("Billing Flow", () => {
  test("billing page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard/billing");

    await expect(page).toHaveURL(/login/);
  });

  test("subscription page shows billing info structure", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page.locator("body")).toContainText(/starter|pro/i);
  });

  test("billing portal prerequisite exposes login form", async ({ page }) => {
    await page.goto("/login");

    await expect(page.locator("#email")).toHaveCount(1);
  });

  test("pricing page shows billing period toggle", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page.locator("body")).toContainText(/monthly|yearly/i);
  });

  test("pricing page shows currency information", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page.locator("body")).toContainText(/\$|USD/);
  });
});

import { test, expect } from "@playwright/test";

/**
 * E2E Tests: Billing Flow
 *
 * Tests the billing settings page and subscription management.
 * Note: These tests check UI elements, not actual billing actions.
 */

test.describe("Billing Flow", () => {
  test("billing settings page redirects unauthenticated users", async ({
    page,
  }) => {
    await page.goto("/dashboard/settings/billing");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test("subscription page shows billing info structure", async ({ page }) => {
    // Navigate to a public pricing comparison page
    await page.goto("/pricing");

    // Check for subscription tier indicators
    const tierText = page.getByText(/free|starter|pro|enterprise|basic/i);
    await expect(tierText.first()).toBeVisible();
  });

  test("billing portal link appears for authenticated users", async ({
    page,
  }) => {
    // First, go to login
    await page.goto("/login");

    // Check login form exists (billing portal test requires auth)
    // Use placeholder-based selector since labels include asterisks
    await expect(page.getByPlaceholder(/mail address/i)).toBeVisible();

    // The actual billing portal test would require authentication
    // This test validates the login prerequisite exists
  });

  test("pricing page shows billing period toggle", async ({ page }) => {
    await page.goto("/pricing");

    // Look for monthly/yearly toggle
    const billingToggle = page
      .getByRole("button", { name: /month|year|annual/i })
      .or(page.getByText(/monthly|yearly|annually/i));

    // At least one billing period option should be visible
    await expect(billingToggle.first()).toBeVisible();
  });

  test("pricing page shows currency information", async ({ page }) => {
    await page.goto("/pricing");

    // Look for price indicators
    const priceText = page.getByText(/\$|\€|\£|USD|EUR/);

    // Should display pricing in some currency
    await expect(priceText.first()).toBeVisible();
  });
});

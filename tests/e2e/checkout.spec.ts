import { test, expect } from "@playwright/test";

/**
 * E2E Tests: Checkout Flow
 *
 * Tests the pricing page and checkout initiation.
 */

test.describe("Checkout Flow", () => {
  test("pricing page loads correctly", async ({ page }) => {
    await page.goto("/pricing");

    // Expect pricing page to have heading
    await expect(
      page.getByRole("heading", { name: /pricing|plans/i }),
    ).toBeVisible();

    // Expect at least one plan to be visible
    await expect(
      page
        .locator("[data-testid='pricing-card']")
        .or(page.getByText(/month|year|free|starter|pro|enterprise/i).first()),
    ).toBeVisible();
  });

  test("pricing cards display checkout buttons", async ({ page }) => {
    await page.goto("/pricing");

    // Look for CTA buttons on pricing cards
    const ctaButtons = page.getByRole("button", {
      name: /start|subscribe|get started|try|upgrade/i,
    });

    // Should have at least one CTA button
    await expect(ctaButtons.first()).toBeVisible();
  });

  test("unauthenticated checkout redirects to login", async ({ page }) => {
    await page.goto("/pricing");

    // Click first checkout button
    const ctaButton = page
      .getByRole("button", { name: /start|subscribe|get started|try|upgrade/i })
      .first();

    if (await ctaButton.isVisible()) {
      await ctaButton.click();

      // Should redirect to login/signup for unauthenticated users
      await expect(page).toHaveURL(/login|signup|auth/, { timeout: 10000 });
    }
  });

  test("pricing page displays features for each tier", async ({ page }) => {
    await page.goto("/pricing");

    // Look for feature lists or checkmarks
    const features = page
      .locator("li")
      .filter({ hasText: /.+/ })
      .or(page.getByText(/unlimited|api|support|credits/i));

    // Should have visible features
    await expect(features.first()).toBeVisible();
  });
});

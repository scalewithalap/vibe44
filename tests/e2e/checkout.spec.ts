import { test, expect } from "@playwright/test";

/**
 * E2E Tests: Checkout Flow
 *
 * Tests the pricing page and checkout initiation.
 */

test.describe("Checkout Flow", () => {
  test("pricing page loads correctly", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page.locator("body")).toContainText(/pricing|starter|pro/i);
  });

  test("pricing cards display checkout buttons", async ({ page }) => {
    await page.goto("/pricing");

    const ctaButtons = page
      .getByRole("link", { name: /start|subscribe|get started|try|upgrade/i })
      .or(
        page.getByRole("button", {
          name: /start|subscribe|get started|try|upgrade/i,
        }),
      );

    // Should have at least one CTA button
    await expect(ctaButtons.first()).toBeVisible();
  });

  test("unauthenticated checkout redirects to login", async ({ page }) => {
    await page.goto("/pricing");

    // Click first checkout button
    const ctaButton = page
      .getByRole("link", { name: /start|subscribe|get started|try|upgrade/i })
      .or(
        page.getByRole("button", {
          name: /start|subscribe|get started|try|upgrade/i,
        }),
      )
      .first();

    if (await ctaButton.isVisible()) {
      await ctaButton.click();

      // Should redirect to login/signup for unauthenticated users
      await expect(page).toHaveURL(/login|signup|auth/, { timeout: 10000 });
    }
  });

  test("pricing page displays features for each tier", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page.locator("body")).toContainText(
      /support|credits|projects|analytics/i,
    );
  });
});

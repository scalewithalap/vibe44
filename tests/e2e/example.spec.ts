import { test, expect } from "@playwright/test";

/**
 * Smoke test: Verify the app loads without error.
 *
 * Replaces the default Playwright boilerplate that hit playwright.dev (external).
 * This test ensures the local dev server is reachable and renders the landing page.
 */

test("landing page loads correctly", async ({ page }) => {
  await page.goto("/");

  // Expect the page to render without a server error
  await expect(page).not.toHaveTitle(/500|Error/i);

  // The page should have some visible content
  const body = page.locator("body");
  await expect(body).toBeVisible();
});

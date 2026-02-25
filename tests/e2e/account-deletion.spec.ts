import { test, expect } from "@playwright/test";

/**
 * E2E Tests: Account Deletion Flow
 *
 * Tests the critical GDPR/App Store compliance path for account deletion.
 * Flow: Settings Page -> Danger Zone -> Delete Dialog -> Confirmation
 *
 * USAGE:
 * - Run basic tests: npx playwright test account-deletion --project=chromium
 * - Run auth tests: npx playwright test account-deletion --project=chromium-authenticated
 *
 * Note: Full deletion is not tested to avoid data loss in environments.
 */

test.describe("Account Deletion - Public", () => {
  test("settings page redirects unauthenticated users to login", async ({
    page,
  }) => {
    // This is the critical security test - unauthenticated users must be blocked
    await page.goto("/dashboard/settings");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test("login page has required form elements", async ({ page }) => {
    // Verify login infrastructure exists (prerequisite for account deletion)
    await page.goto("/login");
    // Wait for client component hydration
    await page.waitForSelector("#email", { timeout: 15000 });

    // Check login form elements
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /sign-in with email & password/i }),
    ).toBeVisible();
  });
});

test.describe("Account Deletion - Authenticated", () => {
  // These tests require the chromium-authenticated project which uses saved session
  // Run with: npx playwright test account-deletion --project=chromium-authenticated

  // Skip all tests in this describe block if no valid auth state
  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard/settings");
    // If redirected to login, auth state is invalid - skip
    if (page.url().includes("/login")) {
      test.skip();
    }
  });

  test("danger zone section is visible in settings", async ({ page }) => {
    await page.goto("/dashboard/settings");
    await page.waitForLoadState("networkidle");

    // Look for Danger Zone heading
    await expect(page.getByText(/danger zone/i)).toBeVisible({
      timeout: 10000,
    });

    // Look for Delete Account button
    await expect(
      page.getByRole("button", { name: /delete account/i }),
    ).toBeVisible();
  });

  test("delete account dialog opens with confirmation requirement", async ({
    page,
  }) => {
    await page.goto("/dashboard/settings");
    await page.waitForLoadState("networkidle");

    // Click Delete Account button to open dialog
    await page
      .getByRole("button", { name: /delete account/i })
      .first()
      .click();

    // Dialog should appear with warning text
    await expect(page.getByText(/cannot be undone/i)).toBeVisible({
      timeout: 5000,
    });

    // Confirmation input should be visible (asks for email)
    const inputElement = page.locator("input[placeholder]").last();
    await expect(inputElement).toBeVisible();
  });

  test("delete button is disabled without email confirmation", async ({
    page,
  }) => {
    await page.goto("/dashboard/settings");
    await page.waitForLoadState("networkidle");

    // Open delete dialog
    await page
      .getByRole("button", { name: /delete account/i })
      .first()
      .click();

    // Wait for dialog to open
    await expect(page.getByText(/cannot be undone/i)).toBeVisible();

    // The submit button in the dialog should be disabled (requires email confirmation)
    const dialogDeleteButton = page
      .getByRole("button", { name: /delete account/i })
      .last();
    await expect(dialogDeleteButton).toBeDisabled();
  });

  test("delete button enables when email matches", async ({ page }) => {
    await page.goto("/dashboard/settings");
    await page.waitForLoadState("networkidle");

    // Open delete dialog
    await page
      .getByRole("button", { name: /delete account/i })
      .first()
      .click();

    // Wait for dialog
    await expect(page.getByText(/cannot be undone/i)).toBeVisible();

    // Get the placeholder text which contains the email to type
    const confirmInput = page.locator("input.bg-white\\/5").last();
    const placeholder = await confirmInput.getAttribute("placeholder");

    // Type the exact email from placeholder
    if (placeholder) {
      await confirmInput.fill(placeholder);

      // The delete button should now be enabled
      const dialogDeleteButton = page
        .getByRole("button", { name: /delete account/i })
        .last();
      await expect(dialogDeleteButton).toBeEnabled();
    }
  });
});

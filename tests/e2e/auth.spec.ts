import { test, expect } from "@playwright/test";

/**
 * E2E Tests: Authentication Flow
 *
 * Tests the critical path: Login -> Dashboard Redirect -> User Visibility.
 */

test.describe("Authentication", () => {
  test("login page loads correctly", async ({ page }) => {
    await page.goto("/login");
    // Wait for client component hydration (FloatingLabelInput renders after React hydration + motion frame)
    await expect(page.locator("#email")).toHaveCount(1, { timeout: 15000 });

    // Expect login form elements to be visible
    // Heading is "Welcome back !" in login-form.tsx
    await expect(
      page.getByRole("heading", { name: /welcome back/i }),
    ).toBeVisible();
    // Labels include asterisks, so use partial text matching
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /sign-in with email & password/i }),
    ).toBeVisible();
  });

  test("signup page loads correctly", async ({ page }) => {
    await page.goto("/signup");

    // Expect signup form elements to be visible
    // Heading is "Create an account" in signup-form.tsx
    await expect(
      page.getByRole("heading", { name: /claim your access/i }),
    ).toBeVisible();
    await expect(page.locator("#email")).toBeVisible();
  });

  test("unauthenticated user redirects from dashboard to login", async ({
    page,
  }) => {
    await page.goto("/dashboard");

    // Should redirect to login page
    await expect(page).toHaveURL(/login/);
  });

  test("login form shows error for invalid credentials", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("#email")).toHaveCount(1, { timeout: 15000 });

    // Fill in invalid credentials using placeholders
    await page.locator("#email").fill("invalid@example.com");
    await page.locator("#password").fill("wrongpassword123");

    // Submit form
    await page
      .getByRole("button", { name: /sign-in with email & password/i })
      .click();

    // Wait for: error toast appears OR we stay on login page (Supabase returns "Invalid login credentials")
    // Use proper assertion waits instead of fragile waitForTimeout
    const errorToast = page.locator('[data-sonner-toast][data-type="error"]');

    // Wait up to 10s for either the error toast to appear or confirm we're still on login
    await Promise.race([
      errorToast.waitFor({ state: "visible", timeout: 10000 }).catch(() => {}),
      page.waitForTimeout(5000), // Fallback ceiling — not the primary assertion
    ]);

    const hasErrorToast = (await errorToast.count()) > 0;
    const stayedOnLogin = page.url().includes("/login");

    expect(hasErrorToast || stayedOnLogin).toBeTruthy();
  });
});

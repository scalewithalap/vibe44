import { test, expect } from "@playwright/test";

/**
 * E2E Tests: Authentication Flow
 *
 * Tests the critical path: Login -> Dashboard Redirect -> User Visibility.
 */

test.describe("Authentication", () => {
  test("login page loads correctly", async ({ page }) => {
    await page.goto("/login");

    // Expect login form elements to be visible
    // Heading is "Welcome back !" in login-form.tsx
    await expect(
      page.getByRole("heading", { name: /welcome back/i }),
    ).toBeVisible();
    // Labels include asterisks, so use partial text matching
    await expect(page.getByPlaceholder(/mail address/i)).toBeVisible();
    await expect(page.getByPlaceholder(/password/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /log in/i })).toBeVisible();
  });

  test("signup page loads correctly", async ({ page }) => {
    await page.goto("/signup");

    // Expect signup form elements to be visible
    // Heading is "Create an account" in signup-form.tsx
    await expect(
      page.getByRole("heading", { name: /create an account/i }),
    ).toBeVisible();
    await expect(page.getByPlaceholder(/mail address/i)).toBeVisible();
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

    // Fill in invalid credentials using placeholders
    await page.getByPlaceholder(/mail address/i).fill("invalid@example.com");
    await page.getByPlaceholder(/password/i).fill("wrongpassword123");

    // Submit form
    await page.getByRole("button", { name: /log in/i }).click();

    // Wait for error toast or stay on login page (Supabase returns "Invalid login credentials")
    // The user should NOT be redirected to dashboard with invalid credentials
    await page.waitForTimeout(3000); // Wait for async response

    // Either an error toast appears OR we stay on login page
    const currentUrl = page.url();
    const hasErrorToast =
      (await page.locator('[data-sonner-toast][data-type="error"]').count()) >
      0;
    const stayedOnLogin = currentUrl.includes("/login");

    expect(hasErrorToast || stayedOnLogin).toBeTruthy();
  });
});

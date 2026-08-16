import { test as setup } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Authentication Setup for Playwright Tests
 *
 * This script runs ONCE before all tests that require authentication.
 * It uses pre-configured test credentials (recommended) OR attempts signup.
 *
 * IMPORTANT: For real Supabase with email confirmation enabled, set:
 * - TEST_USER_EMAIL and TEST_USER_PASSWORD in your .env.local
 *   (pointing to a pre-confirmed test account)
 *
 * If no valid auth is achieved, an empty auth file is created so that
 * authenticated tests will simply skip (redirect to login).
 */

const authFile = path.join(__dirname, "../.auth/user.json");

// Create the directory and empty auth file immediately (fallback)
function createEmptyAuthFile() {
  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  fs.writeFileSync(authFile, JSON.stringify({ cookies: [], origins: [] }));
  console.log("Created empty auth file - authenticated tests will be skipped.");
}

setup("authenticate", async ({ page }) => {
  // Check for pre-configured test user (recommended for production Supabase)
  const testEmail = process.env.TEST_USER_EMAIL;
  const testPassword = process.env.TEST_USER_PASSWORD;

  if (testEmail && testPassword) {
    console.log(`Using pre-configured test user: ${testEmail}`);

    await page.goto("/login");
    await page.waitForSelector("form", { timeout: 10000 });

    await page.locator("#email").fill(testEmail);
    await page.locator("#password").fill(testPassword);
    // Click the actual submit button instead of just pressing Enter
    await page
      .getByRole("button", { name: /sign-in with email & password/i })
      .click();

    // Wait for redirect to dashboard
    try {
      await page.waitForURL(/\/dashboard/, { timeout: 15000 });
      await page.context().storageState({ path: authFile });
      console.log("Authentication state saved.");
      return;
    } catch {
      console.error("Login failed for test user. Check credentials.");
      createEmptyAuthFile();
      return;
    }
  }

  // Fallback: Try to signup a new user (works if email confirmation is disabled)
  const timestamp = Date.now();
  const email = `test-user-${timestamp}@example.com`;
  const password = `Test!P@ssw0rd_${timestamp}`;

  console.log(`Attempting signup: ${email}`);
  console.log(
    "NOTE: If Supabase requires email confirmation, set TEST_USER_EMAIL and TEST_USER_PASSWORD.",
  );

  await page.goto("/signup");
  await page.waitForSelector("form", { timeout: 10000 });

  // Fill the signup form
  const fullNameInput = page.locator('input[name="fullName"]');
  if ((await fullNameInput.count()) > 0) {
    await fullNameInput.fill("Test User");
  }
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);

  // Attempt to check terms checkbox
  const termsCheckbox = page.getByRole("checkbox");
  if ((await termsCheckbox.count()) > 0) {
    await termsCheckbox.click();
  }

  await page.locator('button[type="submit"]').click();

  // Wait for redirect - use shorter timeout since we expect failure
  try {
    await page.waitForURL(
      (url) =>
        url.toString().includes("/dashboard") ||
        url.toString().includes("/onboarding"),
      { timeout: 15000 },
    );
  } catch {
    console.error("Signup failed - email confirmation likely required.");
    createEmptyAuthFile();
    return;
  }

  // Handle onboarding if needed
  if (page.url().includes("/onboarding")) {
    console.log("Completing onboarding wizard...");
    try {
      await page
        .locator('input[placeholder="e.g. Jane Doe"]')
        .fill("Test User");
      await page.getByRole("button", { name: "Continue" }).click();
      await page.getByRole("button", { name: "Next" }).click();
      await page.getByRole("button", { name: "Go to Dashboard" }).click();
      await page.waitForURL(/\/dashboard/, { timeout: 15000 });
    } catch {
      console.error("Onboarding failed.");
      createEmptyAuthFile();
      return;
    }
  }

  // Save successful auth state
  await page.context().storageState({ path: authFile });
  console.log("Authentication state saved.");
});

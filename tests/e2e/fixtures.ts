/* eslint-disable react-hooks/rules-of-hooks */
import { test as base, expect, type Page } from "@playwright/test";

/**
 * =============================================================================
 * AUTHENTICATED TEST FIXTURES
 * =============================================================================
 *
 * Custom Playwright fixtures for authenticated E2E testing sessions.
 *
 * USAGE:
 * ```typescript
 * import { test, expect, authenticatedTest } from './fixtures';
 *
 * // Use for tests requiring authentication
 * authenticatedTest('my auth test', async ({ authenticatedPage }) => {
 *   await authenticatedPage.goto('/dashboard');
 *   // ... test authenticated flows
 * });
 *
 * // Re-export standard test for non-auth tests
 * test('my public test', async ({ page }) => {
 *   await page.goto('/');
 * });
 * ```
 *
 * @see https://playwright.dev/docs/auth
 * @see https://playwright.dev/docs/test-fixtures
 * =============================================================================
 */

// Auth state file path (synced with playwright.config.ts)
const AUTH_FILE = "tests/.auth/user.json";

import fs from "fs";

/**
 * Custom fixtures interface extending Playwright's base fixtures.
 */
interface AuthFixtures {
  /**
   * Pre-authenticated page with session state loaded.
   * Use this for tests that require a logged-in user.
   */
  authenticatedPage: Page;

  /**
   * Whether authentication is available.
   * Use to conditionally skip tests when auth is not configured.
   */
  isAuthenticated: boolean;

  /**
   * Test user email from environment.
   */
  testUserEmail: string | undefined;
}

/**
 * Extended test with authentication fixtures.
 *
 * Uses the saved auth state from auth.setup.ts.
 * If no valid auth state exists, tests using these fixtures will fail gracefully.
 */
export const authenticatedTest = base.extend<AuthFixtures>({
  // Load storage state for authenticated sessions
  storageState: AUTH_FILE,

  // Provide authenticated page fixture
  authenticatedPage: async ({ page }, use: (page: Page) => Promise<void>) => {
    // The page already has auth state loaded via storageState
    await use(page);
  },

  // Check if authentication is available
  isAuthenticated: async ({}, use: (value: boolean) => Promise<void>) => {
    let hasValidAuth = false;

    // Check if credentials exist and if the auth file actually contains session cookies
    if (process.env.TEST_USER_EMAIL && process.env.TEST_USER_PASSWORD) {
      try {
        if (fs.existsSync(AUTH_FILE)) {
          const authData = JSON.parse(fs.readFileSync(AUTH_FILE, "utf-8"));
          if (authData.cookies && authData.cookies.length > 0) {
            hasValidAuth = true;
          }
        }
      } catch {
        // Ignore read/parse errors, assume invalid
      }
    }

    await use(hasValidAuth);
  },

  // Expose test user email
  testUserEmail: async (
    {},
    use: (value: string | undefined) => Promise<void>,
  ) => {
    await use(process.env.TEST_USER_EMAIL);
  },
});

/**
 * Re-export standard Playwright test for non-authenticated tests.
 */
export { base as test, expect };

/**
 * Helper to skip test if authentication is not configured.
 * Use inside test bodies for conditional skipping.
 *
 * @example
 * ```typescript
 * authenticatedTest('requires auth', async ({ page, isAuthenticated }) => {
 *   skipIfNoAuth(isAuthenticated);
 *   // ... rest of test
 * });
 * ```
 */
export function skipIfNoAuth(isAuthenticated: boolean): void {
  if (!isAuthenticated) {
    authenticatedTest.skip();
  }
}

/**
 * Guard to check if valid authentication credentials are available.
 * Returns true when TEST_USER_EMAIL is not set (i.e., auth is NOT available).
 */
export function requiresAuth() {
  return !process.env.TEST_USER_EMAIL;
}

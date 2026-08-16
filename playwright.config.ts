import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";

// Load .env.local for E2E test credentials before initializing config
dotenv.config({ path: path.resolve(__dirname, ".env.local") });

import { config } from "./lib/config";

/**
 * Playwright E2E Test Configuration
 *
 * PROJECTS:
 * - setup: Runs auth.setup.ts ONCE to save session state
 * - chromium: Basic tests (no auth required)
 * - chromium-authenticated: Tests that require logged-in user
 *
 * NOTE: Uses NEXT_PUBLIC_APP_URL from environment for base URL consistency.
 *
 * @see https://playwright.dev/docs/auth
 * @see lib/config.ts for app configuration
 */

// Base URL from environment (same source as lib/config.ts)
const baseURL = config.app.url;

export default defineConfig({
  testDir: "./tests/e2e",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 1,
  /* Limit workers to prevent dev server crashes under parallel load */
  workers: process.env.CI ? 1 : 2,
  /* Global timeout — Windows dev server needs more time under load */
  timeout: 60000,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: "html",
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL from environment - synced with lib/config.ts app.url */
    baseURL,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
  },

  /* Configure projects for major browsers */
  projects: [
    // Auth setup - runs first to create session state
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
    },

    // Public tests (no auth required) — excludes files that use authenticatedTest
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: [
        /.*\.setup\.ts/,
        /mfa\.spec\.ts/,
        /passkeys\.spec\.ts/,
        /org-invite\.spec\.ts/,
      ],
    },

    // Authenticated tests (uses saved session) — only files that use authenticatedTest
    {
      name: "chromium-authenticated",
      use: {
        ...devices["Desktop Chrome"],
        storageState: "tests/.auth/user.json",
      },
      dependencies: ["setup"],
      testMatch: [
        /mfa\.spec\.ts/,
        /passkeys\.spec\.ts/,
        /org-invite\.spec\.ts/,
      ],
    },
  ],

  /* Run your local dev server before starting the tests */
  webServer: {
    command: "npm run dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180000, // 3 minutes for Windows
  },
});

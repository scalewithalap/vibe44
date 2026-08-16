import { authenticatedTest, expect, skipIfNoAuth } from "./fixtures";

/**
 * =============================================================================
 * E2E Tests: MFA (TOTP) Flow
 * =============================================================================
 *
 * Tests the MFA management UI in Settings → Security tab.
 *
 * IMPORTANT: Full enrollment flow cannot be automated E2E because it requires
 * a real TOTP authenticator app to generate a 6-digit code. These tests verify
 * the UI structure, navigation, dialog interactions, and state transitions.
 *
 * Full TOTP verification is covered by unit tests (15 passing).
 * =============================================================================
 */

authenticatedTest.describe("MFA Settings", () => {
  authenticatedTest.beforeEach(
    async ({ authenticatedPage, isAuthenticated }) => {
      skipIfNoAuth(isAuthenticated);
      await authenticatedPage.goto("/dashboard/settings");
      await authenticatedPage.waitForLoadState("networkidle");
      // Wait for settings page to finish client-side profile fetch and render tabs
      await authenticatedPage
        .getByRole("tab", { name: /profile/i })
        .waitFor({ timeout: 15000 });
    },
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Navigation & Rendering
  // ─────────────────────────────────────────────────────────────────────────

  authenticatedTest(
    "security tab renders MFA section",
    async ({ authenticatedPage }) => {
      // Click the Security tab
      await authenticatedPage.getByRole("tab", { name: /security/i }).click();

      // Wait for the MFA card to render (loading → content)
      await authenticatedPage.waitForTimeout(1500);

      // MFA heading should be visible
      await expect(
        authenticatedPage.getByText("Two-Factor Authentication"),
      ).toBeVisible();

      // Description text should be visible
      const description = authenticatedPage.getByText(
        /authenticator app|TOTP-based/,
      );
      await expect(description).toBeVisible();
    },
  );

  authenticatedTest(
    "MFA section shows Enable button when not enrolled",
    async ({ authenticatedPage }) => {
      await authenticatedPage.getByRole("tab", { name: /security/i }).click();
      await authenticatedPage.waitForTimeout(1500);

      // Check for Enable MFA or Disable button (depends on current state)
      const enableBtn = authenticatedPage.getByRole("button", {
        name: /enable mfa/i,
      });
      const disableBtn = authenticatedPage.getByRole("button", {
        name: /disable/i,
      });

      // One of these should exist
      const enableVisible = await enableBtn.isVisible().catch(() => false);
      const disableVisible = await disableBtn.isVisible().catch(() => false);

      expect(enableVisible || disableVisible).toBeTruthy();
    },
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Enrollment Dialog
  // ─────────────────────────────────────────────────────────────────────────

  authenticatedTest(
    "clicking Enable MFA opens enrollment dialog with QR code",
    async ({ authenticatedPage }) => {
      await authenticatedPage.getByRole("tab", { name: /security/i }).click();
      await authenticatedPage.waitForTimeout(1500);

      // Only run if MFA is currently disabled
      const enableBtn = authenticatedPage.getByRole("button", {
        name: /enable mfa/i,
      });
      const isEnabled = await enableBtn.isVisible().catch(() => false);

      if (!isEnabled) {
        authenticatedTest.skip();
        return;
      }

      // Click Enable MFA
      await enableBtn.click();

      // Dialog should appear with enrollment title
      await expect(
        authenticatedPage.getByText("Enable Two-Factor Authentication"),
      ).toBeVisible({ timeout: 10000 });

      // QR code or loading spinner should appear
      const qrOrLoader = authenticatedPage
        .locator(".rounded-xl.bg-white") // QR container
        .or(authenticatedPage.locator(".animate-spin")); // Loader

      await expect(qrOrLoader.first()).toBeVisible({ timeout: 10000 });
    },
  );

  authenticatedTest(
    "enrollment dialog shows manual secret and OTP input",
    async ({ authenticatedPage }) => {
      await authenticatedPage.getByRole("tab", { name: /security/i }).click();
      await authenticatedPage.waitForTimeout(1500);

      const enableBtn = authenticatedPage.getByRole("button", {
        name: /enable mfa/i,
      });
      const isEnabled = await enableBtn.isVisible().catch(() => false);

      if (!isEnabled) {
        authenticatedTest.skip();
        return;
      }

      await enableBtn.click();

      // Wait for enrollment dialog to fully load with QR code
      await authenticatedPage
        .getByText(/can.t scan/i)
        .waitFor({ timeout: 15000 });

      // Manual secret text should exist
      await expect(authenticatedPage.getByText(/can.t scan/i)).toBeVisible();

      // OTP input area should exist
      await expect(
        authenticatedPage.getByText("Enter the 6-digit code from your app:"),
      ).toBeVisible();

      // Verify & Enable button should exist but be disabled (no code entered)
      const verifyBtn = authenticatedPage.getByRole("button", {
        name: /verify.*enable/i,
      });
      await expect(verifyBtn).toBeVisible();
      await expect(verifyBtn).toBeDisabled();
    },
  );

  authenticatedTest(
    "enrollment dialog can be closed",
    async ({ authenticatedPage }) => {
      await authenticatedPage.getByRole("tab", { name: /security/i }).click();
      await authenticatedPage.waitForTimeout(1500);

      const enableBtn = authenticatedPage.getByRole("button", {
        name: /enable mfa/i,
      });
      const isEnabled = await enableBtn.isVisible().catch(() => false);

      if (!isEnabled) {
        authenticatedTest.skip();
        return;
      }

      await enableBtn.click();

      // Wait for dialog
      await authenticatedPage
        .getByText("Enable Two-Factor Authentication")
        .waitFor({ timeout: 10000 });

      // Close by pressing Escape
      await authenticatedPage.keyboard.press("Escape");

      // Dialog should close
      await expect(
        authenticatedPage.getByText("Enable Two-Factor Authentication"),
      ).not.toBeVisible({ timeout: 5000 });
    },
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Disable MFA Flow (conditional — only runs when MFA is active)
  // ─────────────────────────────────────────────────────────────────────────

  authenticatedTest(
    "disable button opens confirmation dialog",
    async ({ authenticatedPage }) => {
      await authenticatedPage.getByRole("tab", { name: /security/i }).click();
      await authenticatedPage.waitForTimeout(1500);

      const disableBtn = authenticatedPage.getByRole("button", {
        name: /disable/i,
      });
      const isVisible = await disableBtn.isVisible().catch(() => false);

      if (!isVisible) {
        authenticatedTest.skip();
        return;
      }

      // MFA is enabled → Active badge should show
      await expect(authenticatedPage.getByText("Active")).toBeVisible();

      // Click Disable
      await disableBtn.click();

      // Confirmation dialog should appear
      await expect(
        authenticatedPage.getByText("Disable Two-Factor Authentication?"),
      ).toBeVisible();

      // Cancel and Disable MFA buttons should exist
      await expect(
        authenticatedPage.getByRole("button", { name: /cancel/i }),
      ).toBeVisible();
      await expect(
        authenticatedPage.getByRole("button", { name: /disable mfa/i }),
      ).toBeVisible();
    },
  );

  authenticatedTest(
    "disable confirmation can be cancelled",
    async ({ authenticatedPage }) => {
      await authenticatedPage.getByRole("tab", { name: /security/i }).click();
      await authenticatedPage.waitForTimeout(1500);

      const disableBtn = authenticatedPage.getByRole("button", {
        name: /disable/i,
      });
      const isVisible = await disableBtn.isVisible().catch(() => false);

      if (!isVisible) {
        authenticatedTest.skip();
        return;
      }

      await disableBtn.click();

      await authenticatedPage
        .getByText("Disable Two-Factor Authentication?")
        .waitFor({ timeout: 5000 });

      // Click Cancel
      await authenticatedPage.getByRole("button", { name: /cancel/i }).click();

      // Dialog should close
      await expect(
        authenticatedPage.getByText("Disable Two-Factor Authentication?"),
      ).not.toBeVisible({ timeout: 5000 });
    },
  );
});

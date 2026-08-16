import { test, expect } from "@playwright/test";

/**
 * =============================================================================
 * E2E TESTS: ADMIN FLOW
 * =============================================================================
 *
 * Tests admin-only pages, access control, and component integration.
 *
 * COVERAGE:
 * - Access control (redirect unauthenticated users)
 * - Admin page structure
 * - Support tickets integration
 * - AI conversations integration
 * =============================================================================
 */

// -----------------------------------------------------------------------------
// ACCESS CONTROL TESTS
// -----------------------------------------------------------------------------

test.describe("Admin Access Control", () => {
  test("admin dashboard redirects unauthenticated users", async ({ page }) => {
    await page.goto("/super-admin");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test("admin system page redirects unauthenticated users", async ({
    page,
  }) => {
    await page.goto("/super-admin/system");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test("admin tickets page redirects unauthenticated users", async ({
    page,
  }) => {
    await page.goto("/super-admin/tickets");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test("admin posts page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/super-admin/blog");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test("admin legal page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/super-admin/legal");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test("admin affiliates page redirects unauthenticated users", async ({
    page,
  }) => {
    await page.goto("/super-admin/affiliates");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test("admin conversations page redirects unauthenticated users", async ({
    page,
  }) => {
    await page.goto("/super-admin/conversations");

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });
});

// -----------------------------------------------------------------------------
// ADMIN PAGE STRUCTURE TESTS
// -----------------------------------------------------------------------------

test.describe("Admin Page Structure", () => {
  test("login page provides admin access path", async ({ page }) => {
    await page.goto("/login");

    // Admin users would log in through the same login page
    // Use placeholder-based selectors since labels include asterisks
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();
  });
});

// -----------------------------------------------------------------------------
// ADMIN API ENDPOINT TESTS
// -----------------------------------------------------------------------------

test.describe("Admin API Endpoints", () => {
  test("admin users API returns 403 for unauthenticated requests", async ({
    request,
  }) => {
    const response = await request.get("/api/super-admin/users");
    expect(response.status()).toBe(403);
  });

  test("admin support-tickets API returns 403 for unauthenticated requests", async ({
    request,
  }) => {
    const response = await request.get("/api/super-admin/support-tickets");
    expect(response.status()).toBe(403);
  });

  test("admin conversations API returns 403 for unauthenticated requests", async ({
    request,
  }) => {
    const response = await request.get("/api/super-admin/conversations");
    expect(response.status()).toBe(403);
  });
});

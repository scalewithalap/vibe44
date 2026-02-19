/**
 * =============================================================================
 * E2E TESTS: INTERNATIONALIZATION (i18n) FLOWS
 * =============================================================================
 *
 * Verifies that the application correctly renders in all supported languages
 * (English, Spanish, French) across critical user flows.
 *
 * STRATEGY:
 * - Locale is cookie-based (NEXT_LOCALE), NOT URL-prefix-based.
 * - Tests set the cookie before navigation to simulate each locale.
 * - Assertions use known translated strings from locale files.
 *
 * COVERED FLOWS:
 * 1. Landing Page (Marketing Hero)
 * 2. Login Page
 * 3. Signup Page
 * 4. Locale Switcher UI interaction
 *
 * @see proxy.ts — Section 8: Locale Detection (i18n)
 * @see locales/frontend/marketing/{en,es,fr}.ts
 * @see locales/frontend/auth/{en,es,fr}.ts
 * =============================================================================
 */

import { test, expect } from "@playwright/test";

// =============================================================================
// LOCALE DATA — Expected strings per locale for assertions
// =============================================================================

interface LocaleData {
  locale: string;
  label: string;
  /** Partial match for the marketing hero title */
  heroTitle: string;
  /** Login page heading */
  loginTitle: string;
  /** Signup page heading */
  signupTitle: string;
  /** Auth page login button text (partial) */
  loginButton: string;
}

const LOCALES: LocaleData[] = [
  {
    locale: "en",
    label: "English",
    heroTitle: "enterprise-grade platform",
    loginTitle: "Welcome back",
    signupTitle: "Create",
    loginButton: "Sign In",
  },
  {
    locale: "es",
    label: "Español",
    heroTitle: "plataforma empresarial",
    loginTitle: "Bienvenido de nuevo",
    signupTitle: "Crear una cuenta",
    loginButton: "Iniciar Sesión",
  },
  {
    locale: "fr",
    label: "Français",
    heroTitle: "plateforme d'entreprise",
    loginTitle: "Bon retour",
    signupTitle: "Créer un compte",
    loginButton: "Se connecter",
  },
];

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Sets the NEXT_LOCALE cookie to the given locale value
 * before navigating. This mirrors the middleware behavior.
 *
 * Uses domain-based cookie to avoid issues when baseURL is undefined.
 */
async function setLocale(
  page: import("@playwright/test").Page,
  locale: string,
  baseURL?: string,
) {
  const domain = baseURL ? new URL(baseURL).hostname : "localhost";
  await page.context().addCookies([
    {
      name: "NEXT_LOCALE",
      value: locale,
      domain,
      path: "/",
    },
  ]);
}

// =============================================================================
// TESTS — Landing Page per Locale
// =============================================================================

test.describe("i18n: Landing Page", () => {
  for (const { locale, label, heroTitle } of LOCALES) {
    test(`renders marketing hero in ${label} (${locale})`, async ({
      page,
      baseURL,
    }) => {
      await setLocale(page, locale, baseURL);
      await page.goto("/");

      // Wait for the hero section to load
      await page.waitForLoadState("domcontentloaded");

      // The hero title should contain the locale-specific substring
      const heroHeading = page.locator("h1").first();
      await expect(heroHeading).toBeVisible({ timeout: 15000 });
      await expect(heroHeading).toContainText(heroTitle, {
        ignoreCase: true,
      });
    });
  }
});

// =============================================================================
// TESTS — Login Page per Locale
// =============================================================================

test.describe("i18n: Login Page", () => {
  for (const { locale, label, loginTitle } of LOCALES) {
    test(`renders login form in ${label} (${locale})`, async ({
      page,
      baseURL,
    }) => {
      await setLocale(page, locale, baseURL);
      await page.goto("/login");

      // The login heading should be locale-specific
      const heading = page.getByRole("heading", {
        name: new RegExp(loginTitle, "i"),
      });
      await expect(heading).toBeVisible({ timeout: 15000 });

      // The submit button should be visible
      const submitButton = page.locator('button[type="submit"]');
      await expect(submitButton).toBeVisible();
    });
  }
});

// =============================================================================
// TESTS — Signup Page per Locale
// =============================================================================

test.describe("i18n: Signup Page", () => {
  for (const { locale, label, signupTitle } of LOCALES) {
    test(`renders signup form in ${label} (${locale})`, async ({
      page,
      baseURL,
    }) => {
      await setLocale(page, locale, baseURL);
      await page.goto("/signup");

      // The signup heading should be locale-specific
      const heading = page.getByRole("heading", {
        name: new RegExp(signupTitle, "i"),
      });
      await expect(heading).toBeVisible({ timeout: 15000 });
    });
  }
});

// =============================================================================
// TESTS — Locale Switcher Interaction
// =============================================================================

test.describe("i18n: Locale Switcher", () => {
  test("switching from English to Spanish updates page content", async ({
    page,
    baseURL,
  }) => {
    // Start in English
    await setLocale(page, "en", baseURL);
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Verify initial English content
    const heroHeading = page.locator("h1").first();
    await expect(heroHeading).toBeVisible({ timeout: 15000 });
    await expect(heroHeading).toContainText("enterprise-grade platform", {
      ignoreCase: true,
    });

    // Find and click the locale switcher (Globe icon button)
    const localeSwitcherButton = page.locator(
      'button:has([class*="lucide-globe"]), button:has(svg.lucide-globe)',
    );

    // The switcher may not be visible if features.i18n is off
    const switcherCount = await localeSwitcherButton.count();
    if (switcherCount === 0) {
      test.skip(
        true,
        "Locale switcher not visible — features.i18n may be disabled",
      );
      return;
    }

    await localeSwitcherButton.first().click();

    // Click "Español" in the dropdown
    const spanishOption = page.getByRole("menuitem", { name: /español/i });
    await expect(spanishOption).toBeVisible({ timeout: 5000 });
    await spanishOption.click();

    // Wait for page refresh/update
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000); // Allow time for React transition

    // Verify the hero title now shows Spanish content
    const updatedHero = page.locator("h1").first();
    await expect(updatedHero).toContainText("plataforma empresarial", {
      ignoreCase: true,
      timeout: 10000,
    });
  });
});

// =============================================================================
// TESTS — Cookie Persistence
// =============================================================================

test.describe("i18n: Cookie Persistence", () => {
  test("locale preference persists across page navigations", async ({
    page,
    baseURL,
  }) => {
    // Set locale to French
    await setLocale(page, "fr", baseURL);

    // Navigate to landing page
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const heroHeading = page.locator("h1").first();
    await expect(heroHeading).toBeVisible({ timeout: 15000 });
    await expect(heroHeading).toContainText("plateforme d'entreprise", {
      ignoreCase: true,
    });

    // Navigate to login page — locale should persist
    await page.goto("/login");
    const loginHeading = page.getByRole("heading", {
      name: /bon retour/i,
    });
    await expect(loginHeading).toBeVisible({ timeout: 15000 });

    // Navigate to signup page — locale should still persist
    await page.goto("/signup");
    const signupHeading = page.getByRole("heading", {
      name: /créer un compte/i,
    });
    await expect(signupHeading).toBeVisible({ timeout: 15000 });
  });
});

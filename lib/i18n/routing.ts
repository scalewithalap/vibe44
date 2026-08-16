/**
 * =============================================================================
 * i18n ROUTING CONFIGURATION
 * =============================================================================
 *
 * Defines supported locales and routing strategy for next-intl.
 *
 * STRATEGY: Cookie-based locale detection (no URL prefix).
 * Routes remain clean: /pricing, not /en/pricing.
 * Locale is persisted in the NEXT_LOCALE cookie.
 *
 * ADDING A NEW LOCALE:
 * 1. Add the ISO 639-1 code to the locales array below
 * 2. Add the display name to config.i18n.localeNames in lib/config.ts
 * 3. Create locales/frontend/{locale}.ts and locales/emails/{locale}.ts
 * 4. Run `npm run build` to verify
 *
 * @see https://next-intl.dev/docs/routing
 * =============================================================================
 */

import { defineRouting } from "next-intl/routing";
import { config } from "@/lib/config";

/**
 * Routing.
 */
export const routing = defineRouting({
  locales: config.i18n.locales as unknown as string[],
  defaultLocale: config.i18n.defaultLocale,
  /**
   * "never" = no locale prefix in URLs.
   * Locale is stored in NEXT_LOCALE cookie instead.
   * This preserves existing URL structure and SEO.
   */
  localePrefix: "never",
});

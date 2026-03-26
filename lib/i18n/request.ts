/**
 * =============================================================================
 * i18n REQUEST CONFIGURATION
 * =============================================================================
 *
 * Server-side configuration for next-intl.
 * Runs on every request to determine the active locale and load messages.
 *
 * LOCALE RESOLUTION ORDER:
 * 1. NEXT_LOCALE cookie (set by language switcher or middleware)
 * 2. Falls back to default locale ("en")
 *
 * @see https://next-intl.dev/docs/getting-started/app-router
 * =============================================================================
 */

import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { routing } from "./routing";
import { config } from "@/lib/config";
import { injectGlobalValues } from "./inject-global-values";

export default getRequestConfig(async () => {
  let locale = routing.defaultLocale;

  try {
    const store = await cookies();
    const cookieLocale = store.get("NEXT_LOCALE")?.value;

    // Validate the cookie value against supported locales
    if (cookieLocale && routing.locales.includes(cookieLocale)) {
      locale = cookieLocale;
    }
  } catch {
    // Expected during static generation (e.g., generateStaticParams).
    // `cookies()` is unavailable outside a request scope — default locale is correct.
  }

  return {
    locale,
    messages: injectGlobalValues(
      (await import(`../../locales/frontend/${locale}`)).default,
      { company: config.app.name, app_name: config.app.shortName },
    ),
  };
});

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

export default getRequestConfig(async () => {
  let locale = routing.defaultLocale;

  try {
    const store = await cookies();
    const cookieLocale = store.get("NEXT_LOCALE")?.value;

    // Validate the cookie value against supported locales
    if (cookieLocale && routing.locales.includes(cookieLocale)) {
      locale = cookieLocale;
    }
  } catch (error) {
    // Expected during static generation (e.g., generateStaticParams)
    if (
      error instanceof Error &&
      (error.message.includes("cookies was called outside a request scope") ||
        error.message.includes("invariant expected app router to be mounted"))
    ) {
      // Fallback to default locale is sufficient
    } else {
      console.warn(
        "[i18n] Error reading cookies, falling back to default:",
        error,
      );
    }
  }

  return {
    locale,
    messages: (await import(`../../locales/frontend/${locale}.json`)).default,
  };
});

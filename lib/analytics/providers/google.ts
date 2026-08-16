/**
 * =============================================================================
 * GOOGLE ANALYTICS (GA4) ADAPTER
 * =============================================================================
 *
 * Google Analytics 4 integration via gtag.js.
 * Script: https://www.googletagmanager.com/gtag/js
 * Env: NEXT_PUBLIC_GA_MEASUREMENT_ID
 *
 * SECURITY: Validates measurement ID format before inline script interpolation
 * to prevent XSS via compromised environment variables.
 *
 * @see https://developers.google.com/analytics/devguides/collection/ga4
 * @module lib/analytics/providers/google
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";

/**
 * GA4 Measurement IDs follow the pattern: G-XXXXXXXXXX.
 * Universal Analytics (UA-) properties were sunset July 2024 and no longer
 * process data — only GA4 IDs are accepted.
 * Validating format prevents script injection via compromised env vars.
 */
const MEASUREMENT_ID_REGEX = /^G-[A-Z0-9]{6,12}$/;

/**
 * GoogleAnalyticsAdapter class.
 */
export class GoogleAnalyticsAdapter implements AnalyticsAdapter {
  readonly name = "google" as const;

  private readonly measurementId: string;

  constructor() {
    const raw = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
    this.measurementId = MEASUREMENT_ID_REGEX.test(raw) ? raw : "";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.measurementId) return null;

    return {
      src: `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(this.measurementId)}`,
      strategy: "afterInteractive",
      inlineScript: [
        "window.dataLayer=window.dataLayer||[];",
        "function gtag(){dataLayer.push(arguments);}",
        "gtag('js',new Date());",
        `gtag('config','${this.measurementId}',{send_page_view:false});`,
      ].join(""),
    };
  }

  trackEvent(name: string, params?: EventParams): void {
    if (typeof window === "undefined" || !window.gtag) return;
    window.gtag("event", name, params);
  }

  trackPageView(url: string): void {
    if (typeof window === "undefined" || !window.gtag) return;
    window.gtag("event", "page_view", {
      page_path: url,
      page_location: typeof window !== "undefined" ? window.location.href : url,
    });
  }

  identify(
    userId: string,
    traits?: Record<string, string | number | boolean>,
  ): void {
    if (typeof window === "undefined" || !window.gtag) return;
    window.gtag("set", { user_id: userId });
    if (traits) {
      window.gtag("set", "user_properties", traits);
    }
  }

  reset(): void {
    // GA4 doesn't have a built-in reset — user_id clears on new session
  }
}

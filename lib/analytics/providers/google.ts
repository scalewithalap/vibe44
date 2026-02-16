/**
 * =============================================================================
 * GOOGLE ANALYTICS (GA4) ADAPTER
 * =============================================================================
 *
 * Google Analytics 4 integration via gtag.js.
 * Script: https://www.googletagmanager.com/gtag/js
 * Env: NEXT_PUBLIC_GA_MEASUREMENT_ID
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
 * GoogleAnalyticsAdapter class.
 */
export class GoogleAnalyticsAdapter implements AnalyticsAdapter {
  readonly name = "google" as const;

  private readonly measurementId: string;

  constructor() {
    this.measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.measurementId) return null;

    return {
      src: `https://www.googletagmanager.com/gtag/js?id=${this.measurementId}`,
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

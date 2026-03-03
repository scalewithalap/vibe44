/**
 * =============================================================================
 * DATAFAST ANALYTICS ADAPTER
 * =============================================================================
 *
 * Privacy-first analytics provider.
 * Script: https://datafa.st/js/script.js
 * Env: NEXT_PUBLIC_DATAFAST_WEBSITE_ID
 *
 * @see https://datafa.st/docs
 * @module lib/analytics/providers/datafast
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";

/**
 * DataFastAdapter class.
 */
export class DataFastAdapter implements AnalyticsAdapter {
  readonly name = "datafast" as const;

  private readonly websiteId: string;

  constructor() {
    this.websiteId = process.env.NEXT_PUBLIC_DATAFAST_WEBSITE_ID ?? "";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.websiteId) return null;

    return {
      src: "https://datafa.st/js/script.js",
      strategy: "afterInteractive",
      crossOrigin: "anonymous",
      dataAttributes: {
        "data-website-id": this.websiteId,
      },
    };
  }

  trackEvent(name: string, params?: EventParams): void {
    if (typeof window === "undefined" || !window.datafast) return;
    window.datafast(name, params);
  }

  trackPageView(): void {
    // DataFast auto-tracks page views via script.js inclusion.
    // Manual calls would create duplicate custom events.
  }

  identify(): void {
    // DataFast is privacy-first — no user identification supported
  }

  reset(): void {
    // DataFast is privacy-first — no session/identity to reset
  }
}

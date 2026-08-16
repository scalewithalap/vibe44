/**
 * =============================================================================
 * DATAFAST ANALYTICS ADAPTER
 * =============================================================================
 *
 * Privacy-first analytics provider.
 * Script: https://datafa.st/js/script.js
 * Env: NEXT_PUBLIC_DATAFAST_WEBSITE_ID, NEXT_PUBLIC_DATAFAST_DOMAIN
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
  private readonly domain: string;

  constructor() {
    this.websiteId = process.env.NEXT_PUBLIC_DATAFAST_WEBSITE_ID ?? "";
    this.domain = process.env.NEXT_PUBLIC_DATAFAST_DOMAIN ?? "";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.websiteId || !this.domain) return null;

    return {
      src: "https://datafa.st/js/script.js",
      strategy: "afterInteractive",
      crossOrigin: "anonymous",
      dataAttributes: {
        "data-website-id": this.websiteId,
        "data-domain": this.domain,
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

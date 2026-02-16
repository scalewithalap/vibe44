/**
 * =============================================================================
 * PIRSCH ANALYTICS ADAPTER
 * =============================================================================
 *
 * Privacy-first, cookie-free web analytics.
 * Script: https://api.pirsch.io/pa.js
 * Env: NEXT_PUBLIC_PIRSCH_CODE
 *
 * @see https://docs.pirsch.io/get-started/frontend-integration
 * @module lib/analytics/providers/pirsch
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";

/**
 * PirschAdapter class.
 */
export class PirschAdapter implements AnalyticsAdapter {
  readonly name = "pirsch" as const;

  private readonly code: string;

  constructor() {
    this.code = process.env.NEXT_PUBLIC_PIRSCH_CODE ?? "";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.code) return null;

    return {
      src: "https://api.pirsch.io/pa.js",
      strategy: "afterInteractive",
      dataAttributes: {
        "data-code": this.code,
        id: "pianjs",
      },
    };
  }

  trackEvent(name: string, params?: EventParams): void {
    if (typeof window === "undefined" || !window.pirsch) return;
    window.pirsch(name, { meta: params });
  }

  trackPageView(url: string): void {
    if (typeof window === "undefined" || !window.pirsch) return;
    window.pirsch("pageview", { meta: { url } });
  }

  identify(): void {
    // Pirsch is privacy-first — no user identification supported
  }

  reset(): void {
    // Pirsch is privacy-first — no session/identity to reset
  }
}

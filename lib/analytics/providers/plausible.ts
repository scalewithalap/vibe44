/**
 * =============================================================================
 * PLAUSIBLE ANALYTICS ADAPTER
 * =============================================================================
 *
 * Privacy-first, open-source analytics.
 * Script: https://plausible.io/js/script.js
 * Env: NEXT_PUBLIC_PLAUSIBLE_DOMAIN
 *
 * @see https://plausible.io/docs
 * @module lib/analytics/providers/plausible
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";

/**
 * PlausibleAdapter class.
 */
export class PlausibleAdapter implements AnalyticsAdapter {
  readonly name = "plausible" as const;

  private readonly domain: string;

  constructor() {
    this.domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.domain) return null;

    return {
      src: "https://plausible.io/js/script.js",
      strategy: "afterInteractive",
      crossOrigin: "anonymous",
      dataAttributes: {
        "data-domain": this.domain,
      },
    };
  }

  trackEvent(name: string, params?: EventParams): void {
    if (typeof window === "undefined" || !window.plausible) return;
    window.plausible(name, { props: params });
  }

  trackPageView(): void {
    // Plausible auto-tracks page views via script.js inclusion.
    // Manual calls would create duplicate billable custom events.
  }

  identify(): void {
    // Plausible is privacy-first — no user identification supported
  }

  reset(): void {
    // Plausible is privacy-first — no session/identity to reset
  }
}

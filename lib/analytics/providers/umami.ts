/**
 * =============================================================================
 * UMAMI ANALYTICS ADAPTER
 * =============================================================================
 *
 * Privacy-first, open-source web analytics with session identification.
 * Script: {UMAMI_HOST}/script.js
 * Env: NEXT_PUBLIC_UMAMI_WEBSITE_ID, NEXT_PUBLIC_UMAMI_HOST
 *
 * @see https://docs.umami.is/docs/tracker-functions
 * @module lib/analytics/providers/umami
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";

/**
 * UmamiAdapter class.
 */
export class UmamiAdapter implements AnalyticsAdapter {
  readonly name = "umami" as const;

  private readonly websiteId: string;
  private readonly host: string;

  constructor() {
    this.websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "";
    this.host = process.env.NEXT_PUBLIC_UMAMI_HOST ?? "https://cloud.umami.is";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.websiteId) return null;

    return {
      src: `${this.host}/script.js`,
      strategy: "afterInteractive",
      dataAttributes: {
        "data-website-id": this.websiteId,
      },
    };
  }

  trackEvent(name: string, params?: EventParams): void {
    if (typeof window === "undefined" || !window.umami) return;
    window.umami.track(name, params);
  }

  trackPageView(url: string): void {
    if (typeof window === "undefined" || !window.umami) return;
    window.umami.track((props) => ({ ...props, url }));
  }

  identify(
    userId: string,
    traits?: Record<string, string | number | boolean>,
  ): void {
    if (typeof window === "undefined" || !window.umami) return;
    window.umami.identify(userId, traits);
  }

  reset(): void {
    // Umami does not have an explicit reset function
  }
}

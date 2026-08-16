/**
 * =============================================================================
 * UMAMI ANALYTICS ADAPTER
 * =============================================================================
 *
 * Privacy-first, open-source web analytics with session identification.
 * Script: {UMAMI_HOST}/script.js
 * Env: NEXT_PUBLIC_UMAMI_WEBSITE_ID, NEXT_PUBLIC_UMAMI_HOST
 *
 * SECURITY:
 * - Host URL is validated as a well-formed HTTPS URL before injection into
 *   the <Script src> attribute, preventing script injection via env vars.
 *
 * @see https://docs.umami.is/docs/tracker-functions
 * @module lib/analytics/providers/umami
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";

// =============================================================================
// VALIDATION
// =============================================================================

/**
 * Validates that a host string is a well-formed HTTPS URL.
 * Prevents arbitrary script loading via compromised NEXT_PUBLIC_UMAMI_HOST.
 */
function isValidHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

// =============================================================================
// ADAPTER
// =============================================================================

/**
 * UmamiAdapter class.
 */
export class UmamiAdapter implements AnalyticsAdapter {
  readonly name = "umami" as const;

  private readonly websiteId: string;
  private readonly host: string;

  constructor() {
    this.websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "";
    const rawHost =
      process.env.NEXT_PUBLIC_UMAMI_HOST ?? "https://cloud.umami.is";
    // Validate host URL — reject malformed values to prevent script injection
    this.host = isValidHttpsUrl(rawHost) ? rawHost : "";
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    if (!this.websiteId || !this.host) return null;

    return {
      src: `${this.host}/script.js`,
      strategy: "afterInteractive",
      dataAttributes: {
        "data-website-id": this.websiteId,
        "data-auto-track": "false",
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

  /**
   * Identify a user session in Umami.
   * Per Umami docs, identify() accepts a single object with session data,
   * or a unique ID string. We merge traits with the userId into one object.
   *
   * @see https://umami.is/docs/tracker-functions
   */
  identify(
    userId: string,
    traits?: Record<string, string | number | boolean>,
  ): void {
    if (typeof window === "undefined" || !window.umami) return;
    window.umami.identify({ ...traits, id: userId });
  }

  reset(): void {
    // Umami does not have an explicit reset function
  }
}

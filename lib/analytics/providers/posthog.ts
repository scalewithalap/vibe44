/**
 * =============================================================================
 * POSTHOG ANALYTICS ADAPTER
 * =============================================================================
 *
 * PostHog product analytics integration via posthog-js npm SDK.
 * Uses lazy initialization to avoid loading the SDK until needed.
 * Env: NEXT_PUBLIC_POSTHOG_KEY, NEXT_PUBLIC_POSTHOG_HOST
 *
 * SECURITY:
 * - API key is validated against the `phc_` prefix format before use.
 * - Host URL is validated as a well-formed HTTPS URL before use.
 * - No inline script interpolation — SDK-based initialization eliminates XSS.
 *
 * @see https://posthog.com/docs/libraries/js
 * @module lib/analytics/providers/posthog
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
 * PostHog API keys always start with `phc_` followed by alphanumeric chars.
 * Validating format prevents usage of malformed or compromised env vars.
 */
const POSTHOG_KEY_REGEX = /^phc_[a-zA-Z0-9]+$/;

/**
 * Validates that a host string is a well-formed HTTPS URL.
 * Prevents script injection via compromised NEXT_PUBLIC_POSTHOG_HOST.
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
// LAZY SDK INSTANCE
// =============================================================================

/** Lazy-loaded PostHog instance */
let posthogInstance: typeof import("posthog-js").default | null = null;
let initialized = false;

async function getPostHog() {
  if (!posthogInstance) {
    const { default: posthog } = await import("posthog-js");
    posthogInstance = posthog;
  }
  return posthogInstance;
}

// =============================================================================
// ADAPTER
// =============================================================================

/**
 * PostHogAdapter class.
 */
export class PostHogAdapter implements AnalyticsAdapter {
  readonly name = "posthog" as const;

  private readonly apiKey: string;
  private readonly apiHost: string;

  constructor() {
    const rawKey = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "";
    const rawHost =
      process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

    // Validate inputs — reject malformed values to prevent misuse
    this.apiKey = POSTHOG_KEY_REGEX.test(rawKey) ? rawKey : "";
    this.apiHost = isValidHttpsUrl(rawHost) ? rawHost : "";
  }

  private async ensureInit(): Promise<
    typeof import("posthog-js").default | null
  > {
    if (typeof window === "undefined" || !this.apiKey || !this.apiHost)
      return null;

    const ph = await getPostHog();
    if (!initialized) {
      ph.init(this.apiKey, {
        api_host: this.apiHost,
        defaults: "2026-01-30",
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        disable_session_recording: true,
        respect_dnt: true,
      });
      initialized = true;
    }
    return ph;
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    // PostHog uses the npm SDK, not a CDN script tag.
    return null;
  }

  trackEvent(name: string, params?: EventParams): void {
    void this.ensureInit()
      .then((ph) => {
        if (!ph) return;
        ph.capture(name, params);
      })
      .catch(() => {});
  }

  trackPageView(url: string): void {
    void this.ensureInit()
      .then((ph) => {
        if (!ph) return;
        ph.capture("$pageview", { $current_url: url });
      })
      .catch(() => {});
  }

  identify(
    userId: string,
    traits?: Record<string, string | number | boolean>,
  ): void {
    void this.ensureInit()
      .then((ph) => {
        if (!ph) return;
        ph.identify(userId, traits);
      })
      .catch(() => {});
  }

  reset(): void {
    void this.ensureInit()
      .then((ph) => {
        if (!ph) return;
        ph.reset();
      })
      .catch(() => {});
  }
}

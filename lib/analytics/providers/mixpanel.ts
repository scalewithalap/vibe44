/**
 * =============================================================================
 * MIXPANEL ANALYTICS ADAPTER
 * =============================================================================
 *
 * Mixpanel product analytics integration via mixpanel-browser npm SDK.
 * Uses lazy initialization to avoid loading the SDK until needed.
 * Env: NEXT_PUBLIC_MIXPANEL_TOKEN
 *
 * SECURITY:
 * - Token is validated against the 32-char hex format before use.
 * - No inline script interpolation — SDK-based initialization eliminates XSS.
 *
 * DEPRECATION NOTE:
 * Previously used CDN snippet (mixpanel-2-latest.min.js) with legacy __SV=1.2
 * stub. Migrated to npm package to avoid /decide endpoint deprecation (April 2026)
 * and to ensure version pinning.
 *
 * @see https://docs.mixpanel.com/docs/tracking-methods/sdks/javascript
 * @module lib/analytics/providers/mixpanel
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
 * Mixpanel project tokens are 32-character hexadecimal strings.
 * Validating format prevents script injection via compromised env vars.
 */
const MIXPANEL_TOKEN_REGEX = /^[a-f0-9]{32}$/i;

// =============================================================================
// LAZY SDK INSTANCE
// =============================================================================

/** Lazy-loaded Mixpanel instance */
let mixpanelInstance: typeof import("mixpanel-browser") | null = null;
let initialized = false;

async function getMixpanel() {
  if (!mixpanelInstance) {
    mixpanelInstance = await import("mixpanel-browser");
  }
  return mixpanelInstance;
}

// =============================================================================
// ADAPTER
// =============================================================================

/**
 * MixpanelAdapter class.
 */
export class MixpanelAdapter implements AnalyticsAdapter {
  readonly name = "mixpanel" as const;

  private readonly token: string;

  constructor() {
    const raw = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN ?? "";
    // Validate token format — reject malformed values to prevent misuse
    this.token = MIXPANEL_TOKEN_REGEX.test(raw) ? raw : "";
  }

  private async ensureInit(): Promise<
    typeof import("mixpanel-browser") | null
  > {
    if (typeof window === "undefined" || !this.token) return null;

    const mp = await getMixpanel();
    if (!initialized) {
      mp.init(this.token, {
        track_pageview: false,
        persistence: "localStorage",
        opt_out_tracking_by_default: true,
      });
      mp.opt_in_tracking();
      initialized = true;
    }
    return mp;
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    // Mixpanel uses the npm SDK, not a CDN script tag.
    return null;
  }

  trackEvent(name: string, params?: EventParams): void {
    void this.ensureInit()
      .then((mp) => {
        if (!mp) return;
        mp.track(name, params);
      })
      .catch(() => {});
  }

  trackPageView(url: string): void {
    void this.ensureInit()
      .then((mp) => {
        if (!mp) return;
        mp.track("$mp_web_page_view", { current_url: url });
      })
      .catch(() => {});
  }

  identify(
    userId: string,
    traits?: Record<string, string | number | boolean>,
  ): void {
    void this.ensureInit()
      .then((mp) => {
        if (!mp) return;
        mp.identify(userId);
        if (traits) {
          mp.people.set(traits);
        }
      })
      .catch(() => {});
  }

  reset(): void {
    void this.ensureInit()
      .then((mp) => {
        if (!mp) return;
        mp.reset();
      })
      .catch(() => {});
  }
}

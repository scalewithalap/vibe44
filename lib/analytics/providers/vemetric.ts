/**
 * =============================================================================
 * VEMETRIC ANALYTICS ADAPTER
 * =============================================================================
 *
 * Product analytics via @vemetric/web npm SDK.
 * Supports custom events, user identification, and auto page views.
 * No CDN script — SDK-based initialization.
 *
 * Env: NEXT_PUBLIC_VEMETRIC_TOKEN
 *
 * @see https://vemetric.com/docs/sdks/javascript
 * @module lib/analytics/providers/vemetric
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";

/** Lazy-loaded vemetric instance */
let vemetricInstance: typeof import("@vemetric/web").vemetric | null = null;
let initialized = false;

async function getVemetric() {
  if (!vemetricInstance) {
    const { vemetric } = await import("@vemetric/web");
    vemetricInstance = vemetric;
  }
  return vemetricInstance;
}

/**
 * VemetricAdapter class.
 */
export class VemetricAdapter implements AnalyticsAdapter {
  readonly name = "vemetric" as const;

  private readonly token: string;

  constructor() {
    this.token = process.env.NEXT_PUBLIC_VEMETRIC_TOKEN ?? "";
  }

  private async ensureInit(): Promise<
    typeof import("@vemetric/web").vemetric | null
  > {
    if (typeof window === "undefined" || !this.token) return null;

    const vm = await getVemetric();
    if (!initialized) {
      vm.init({
        token: this.token,
        trackPageViews: false,
        trackOutboundLinks: false,
        trackDataAttributes: false,
        allowCookies: false,
      });
      initialized = true;
    }
    return vm;
  }

  getScriptProps(): AnalyticsScriptConfig | null {
    // Vemetric uses an npm SDK, not a CDN script.
    return null;
  }

  trackEvent(name: string, params?: EventParams): void {
    void this.ensureInit()
      .then((vm) => {
        if (!vm) return;
        void vm.trackEvent(name, {
          eventData: params as Record<string, string | number | boolean>,
        });
      })
      .catch(() => {});
  }

  trackPageView(): void {
    void this.ensureInit()
      .then((vm) => {
        if (!vm) return;
        void vm.trackPageView();
      })
      .catch(() => {});
  }

  identify(
    userId: string,
    traits?: Record<string, string | number | boolean>,
  ): void {
    void this.ensureInit()
      .then((vm) => {
        if (!vm) return;
        void vm.identify({
          identifier: userId,
          ...(traits?.displayName
            ? { displayName: String(traits.displayName) }
            : {}),
        });
      })
      .catch(() => {});
  }

  reset(): void {
    void this.ensureInit()
      .then((vm) => {
        if (!vm) return;
        void vm.resetUser();
      })
      .catch(() => {});
  }
}

/**
 * =============================================================================
 * UNIVERSAL ANALYTICS ADAPTER — FACTORY + PUBLIC API
 * =============================================================================
 *
 * This is the SINGLE entry point for analytics functionality.
 * The entire app imports from here, NEVER from concrete provider files.
 *
 * CONFIGURATION:
 * Set NEXT_EXTERNAL_ANALYTICS_PROVIDER environment variable to switch providers:
 * - 'datafast' (default)
 * - 'google'
 * - 'mixpanel'
 * - 'posthog'
 * - 'plausible'
 * - 'pirsch'
 * - 'umami'
 * - 'vercel'
 * - 'vemetric'
 *
 * LOOSE COUPLING PRINCIPLE:
 * If you delete any provider file, just don't set that provider in env.
 * The app will still compile and run with remaining providers.
 *
 * @example
 * ```ts
 * import { getAnalyticsAdapter, trackEvent, trackSignup } from '@/lib/analytics';
 *
 * // Direct adapter access
 * const adapter = getAnalyticsAdapter();
 * adapter.trackEvent('button_click', { button_id: 'cta-hero' });
 *
 * // Or use pre-built helpers
 * trackSignup({ method: 'google', plan: 'pro' });
 * ```
 *
 * @module lib/analytics
 */

import type { AnalyticsAdapter, AnalyticsProvider, EventParams } from "./types";
import { DEFAULT_ANALYTICS_PROVIDER } from "./types";
import { isDevMode } from "@/lib/config";
import { isAnalyticsEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";

// =============================================================================
// PROVIDER IMPORT MAP
// =============================================================================

/**
 * Static import map for all analytics providers.
 * Uses dynamic import() for ESM compatibility and tree-shaking.
 * Each provider is lazy-loaded only when selected.
 */
const PROVIDER_FACTORIES: Record<
  AnalyticsProvider,
  () => Promise<AnalyticsAdapter>
> = {
  datafast: async () => {
    const { DataFastAdapter } = await import("./providers/datafast");
    return new DataFastAdapter();
  },
  google: async () => {
    const { GoogleAnalyticsAdapter } = await import("./providers/google");
    return new GoogleAnalyticsAdapter();
  },
  mixpanel: async () => {
    const { MixpanelAdapter } = await import("./providers/mixpanel");
    return new MixpanelAdapter();
  },
  posthog: async () => {
    const { PostHogAdapter } = await import("./providers/posthog");
    return new PostHogAdapter();
  },
  plausible: async () => {
    const { PlausibleAdapter } = await import("./providers/plausible");
    return new PlausibleAdapter();
  },
  pirsch: async () => {
    const { PirschAdapter } = await import("./providers/pirsch");
    return new PirschAdapter();
  },
  umami: async () => {
    const { UmamiAdapter } = await import("./providers/umami");
    return new UmamiAdapter();
  },
  vercel: async () => {
    const { VercelAnalyticsAdapter } = await import("./providers/vercel");
    return new VercelAnalyticsAdapter();
  },
  vemetric: async () => {
    const { VemetricAdapter } = await import("./providers/vemetric");
    return new VemetricAdapter();
  },
};

// =============================================================================
// ADAPTER REGISTRY
// =============================================================================

/**
 * No-op adapter used during SSR to prevent server-side caching of
 * client-only analytics state. All methods are safe no-ops.
 */
const SSR_NOOP_ADAPTER: AnalyticsAdapter = {
  name: "datafast",
  getScriptProps: () => null,
  trackEvent: () => {},
  trackPageView: () => {},
  identify: () => {},
  reset: () => {},
};

/** Cached adapter instance — instantiated once per provider type. */
let adapterCache: AnalyticsAdapter | null = null;
let cachedProviderType: AnalyticsProvider | null = null;

/** Pending init promise to avoid race conditions during lazy loading. */
let initPromise: Promise<AnalyticsAdapter> | null = null;

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Gets the currently configured analytics provider type.
 * Reads from NEXT_EXTERNAL_ANALYTICS_PROVIDER env var.
 *
 * @returns The active provider type string
 */
export function getAnalyticsProviderType(): AnalyticsProvider {
  return (
    (process.env.NEXT_EXTERNAL_ANALYTICS_PROVIDER as AnalyticsProvider) ||
    DEFAULT_ANALYTICS_PROVIDER
  );
}

/**
 * Gets the currently configured analytics adapter.
 *
 * Returns the cached adapter synchronously if available, or a no-op SSR adapter
 * on the server. On the client, triggers async initialization on first call
 * and returns the no-op adapter until ready (fire-and-forget pattern).
 *
 * USAGE:
 * ```ts
 * const adapter = getAnalyticsAdapter();
 * adapter.trackEvent('signup', { method: 'google' });
 * ```
 *
 * The adapter is determined by the NEXT_EXTERNAL_ANALYTICS_PROVIDER env var.
 * Defaults to 'datafast' if not set.
 *
 * @returns The configured AnalyticsAdapter instance (or no-op if not yet loaded)
 */
export function getAnalyticsAdapter(): AnalyticsAdapter {
  // SSR guard — never cache analytics adapters on the server
  if (typeof window === "undefined") {
    return SSR_NOOP_ADAPTER;
  }

  const providerType = getAnalyticsProviderType();

  // Return cached instance if same provider
  if (adapterCache && cachedProviderType === providerType) {
    return adapterCache;
  }

  // Start async initialization (fire-and-forget)
  if (!initPromise || cachedProviderType !== providerType) {
    const factory = PROVIDER_FACTORIES[providerType];
    if (!factory) {
      if (isDevMode()) {
        log.error(`[Analytics] Unknown provider: ${providerType}`);
      }
      return SSR_NOOP_ADAPTER;
    }

    initPromise = factory()
      .then((adapter) => {
        adapterCache = adapter;
        cachedProviderType = providerType;
        return adapter;
      })
      .catch((error) => {
        if (isDevMode()) {
          log.error("[Analytics] Failed to load adapter:", error);
        }
        return SSR_NOOP_ADAPTER;
      });
  }

  // Return cached adapter if available, otherwise no-op until async init completes
  return adapterCache ?? SSR_NOOP_ADAPTER;
}

/**
 * Checks if a specific provider is the active one.
 *
 * @param type - The provider to check
 * @returns True if this is the active provider
 */
export function isAnalyticsProviderActive(type: AnalyticsProvider): boolean {
  return getAnalyticsProviderType() === type;
}

// =============================================================================
// AUTH METHOD TYPE
// =============================================================================

/**
 * All authentication methods supported by the app.
 * Kept in sync with the OAuth providers and auth mechanisms.
 */
type AuthMethod =
  | "email"
  | "google"
  | "github"
  | "discord"
  | "apple"
  | "twitter"
  | "magic_link"
  | "passkey";

// =============================================================================
// PRE-BUILT EVENT HELPERS
// =============================================================================

/**
 * Track a custom event.
 * Delegates to the active analytics adapter.
 *
 * @param eventName - Event name (lowercase, max 64 chars)
 * @param params - Optional event parameters (max 10 params)
 */
export function trackEvent(eventName: string, params?: EventParams): void {
  if (!isAnalyticsEnabled()) return;
  try {
    getAnalyticsAdapter().trackEvent(eventName, params);
  } catch (error) {
    if (isDevMode()) {
      log.error("[Analytics] Failed to track event:", error);
    }
  }
}

/**
 * Track user signup.
 *
 * NOTE: Never pass PII (email, name, etc.) to third-party analytics.
 * Only anonymized metadata (method, plan) should be tracked.
 */
export function trackSignup(params?: {
  method?: AuthMethod;
  plan?: string;
}): void {
  trackEvent("signup", params);
}

/**
 * Track user login.
 */
export function trackLogin(params?: { method?: AuthMethod }): void {
  trackEvent("login", params);
}

/**
 * Track checkout initiation.
 */
export function trackCheckout(params?: {
  product_id?: string;
  price?: string;
  plan?: string;
}): void {
  trackEvent("initiate_checkout", params);
}

/**
 * Track successful purchase.
 */
export function trackPurchase(params?: {
  product_id?: string;
  price?: string;
  plan?: string;
  order_id?: string;
}): void {
  trackEvent("purchase", params);
}

/**
 * Track subscription activation.
 */
export function trackSubscription(params?: {
  plan?: string;
  interval?: "month" | "year";
  price?: string;
}): void {
  trackEvent("subscription", params);
}

/**
 * Track newsletter signup.
 */
export function trackNewsletter(params?: { source?: string }): void {
  trackEvent("newsletter_signup", params);
}

/**
 * Track CTA button click.
 */
export function trackCTA(params?: {
  button_id?: string;
  location?: string;
  text?: string;
}): void {
  trackEvent("cta_click", params);
}

/**
 * Track feature usage.
 */
export function trackFeature(params?: {
  feature_name?: string;
  action?: string;
}): void {
  trackEvent("feature_used", params);
}

/**
 * Track page view (manual).
 * Note: The AnalyticsProvider component handles automatic page views.
 * Use this only for SPAs or special cases.
 */
export function trackPageView(params?: {
  path?: string;
  title?: string;
}): void {
  trackEvent("pageview", params);
}

/**
 * Track error occurrence.
 */
export function trackError(params?: {
  error_type?: string;
  message?: string;
  page?: string;
}): void {
  trackEvent("error", params);
}

/**
 * Identify a user (post-login).
 * Delegates to the active adapter's identify method.
 */
export function identifyUser(
  userId: string,
  traits?: Record<string, string | number | boolean>,
): void {
  if (!isAnalyticsEnabled()) return;
  try {
    getAnalyticsAdapter().identify(userId, traits);
  } catch (error) {
    if (isDevMode()) {
      log.error("[Analytics] Failed to identify user:", error);
    }
  }
}

/**
 * Reset user identity (logout).
 * Delegates to the active adapter's reset method.
 */
export function resetAnalytics(): void {
  if (!isAnalyticsEnabled()) return;
  try {
    getAnalyticsAdapter().reset();
  } catch (error) {
    if (isDevMode()) {
      log.error("[Analytics] Failed to reset:", error);
    }
  }
}

// =============================================================================
// RE-EXPORTS
// =============================================================================

export type {
  EventParams,
  AnalyticsConfig,
  AnalyticsProvider,
  AnalyticsAdapter,
  AnalyticsScriptConfig,
} from "./types";

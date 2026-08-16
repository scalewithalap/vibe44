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
 * - 'mixpanel' (default)
 * - 'datafast'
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
import { hasAnalyticsConsent } from "./consent";
import { isDevMode } from "@/lib/config";
import { isAnalyticsEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { DataFastAdapter } from "./providers/datafast";
import { GoogleAnalyticsAdapter } from "./providers/google";
import { MixpanelAdapter } from "./providers/mixpanel";
import { PirschAdapter } from "./providers/pirsch";
import { PlausibleAdapter } from "./providers/plausible";
import { PostHogAdapter } from "./providers/posthog";
import { UmamiAdapter } from "./providers/umami";
import { VemetricAdapter } from "./providers/vemetric";
import { VercelAnalyticsAdapter } from "./providers/vercel";

// =============================================================================
// PROVIDER IMPORT MAP
// =============================================================================

/**
 * Synchronous provider map.
 * Provider SDKs that carry real client weight remain lazy-loaded inside their
 * adapter methods; script injection must be synchronous for first render.
 */
const PROVIDER_FACTORIES: Record<AnalyticsProvider, () => AnalyticsAdapter> = {
  datafast: () => new DataFastAdapter(),
  google: () => new GoogleAnalyticsAdapter(),
  mixpanel: () => new MixpanelAdapter(),
  posthog: () => new PostHogAdapter(),
  plausible: () => new PlausibleAdapter(),
  pirsch: () => new PirschAdapter(),
  umami: () => new UmamiAdapter(),
  vercel: () => new VercelAnalyticsAdapter(),
  vemetric: () => new VemetricAdapter(),
};

// =============================================================================
// ADAPTER REGISTRY
// =============================================================================

/**
 * No-op adapter used during SSR to prevent server-side caching of
 * client-only analytics state. All methods are safe no-ops.
 */
const SSR_NOOP_ADAPTER: AnalyticsAdapter = {
  name: "mixpanel",
  getScriptProps: () => null,
  trackEvent: () => {},
  trackPageView: () => {},
  identify: () => {},
  reset: () => {},
};

/** Cached adapter instance — instantiated once per provider type. */
let adapterCache: AnalyticsAdapter | null = null;
let cachedProviderType: AnalyticsProvider | null = null;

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
 * Defaults to 'mixpanel' if not set.
 *
 * @returns The configured AnalyticsAdapter instance (or no-op if not yet loaded)
 */
export function getAnalyticsAdapter(): AnalyticsAdapter {
  // SSR guard — never cache analytics adapters on the server
  if (typeof window === "undefined") {
    return SSR_NOOP_ADAPTER;
  }

  if (!isAnalyticsEnabled() || !hasAnalyticsConsent()) {
    return SSR_NOOP_ADAPTER;
  }

  const providerType = getAnalyticsProviderType();

  // Return cached instance if same provider
  if (adapterCache && cachedProviderType === providerType) {
    return adapterCache;
  }

  const factory = PROVIDER_FACTORIES[providerType];
  if (!factory) {
    if (isDevMode()) {
      log.error(`[Analytics] Unknown provider: ${providerType}`);
    }
    return SSR_NOOP_ADAPTER;
  }

  adapterCache = factory();
  cachedProviderType = providerType;
  return adapterCache;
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
  if (
    !isAnalyticsEnabled() ||
    (typeof window !== "undefined" && !hasAnalyticsConsent())
  )
    return;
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
  if (
    !isAnalyticsEnabled() ||
    (typeof window !== "undefined" && !hasAnalyticsConsent())
  )
    return;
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
  if (
    !isAnalyticsEnabled() ||
    (typeof window !== "undefined" && !hasAnalyticsConsent())
  )
    return;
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

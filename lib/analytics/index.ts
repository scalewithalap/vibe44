/**
 * =============================================================================
 * UNIVERSAL ANALYTICS ADAPTER — FACTORY + PUBLIC API
 * =============================================================================
 *
 * This is the SINGLE entry point for analytics functionality.
 * The entire app imports from here, NEVER from concrete provider files.
 *
 * CONFIGURATION:
 * Set NEXT_PUBLIC_ANALYTICS_PROVIDER environment variable to switch providers:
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

// =============================================================================
// ADAPTER REGISTRY
// =============================================================================

/** Cached adapter instance — instantiated once per provider type. */
let adapterCache: AnalyticsAdapter | null = null;
let cachedProviderType: AnalyticsProvider | null = null;

/**
 * Instantiates the correct adapter based on provider type.
 * Unlike the payment factory, analytics adapters are client-side synchronous —
 * no dynamic imports needed.
 */
function createAdapter(type: AnalyticsProvider): AnalyticsAdapter {
  switch (type) {
    case "datafast": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { DataFastAdapter } = require("./providers/datafast");
      return new DataFastAdapter();
    }
    case "google": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { GoogleAnalyticsAdapter } = require("./providers/google");
      return new GoogleAnalyticsAdapter();
    }
    case "mixpanel": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { MixpanelAdapter } = require("./providers/mixpanel");
      return new MixpanelAdapter();
    }
    case "posthog": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PostHogAdapter } = require("./providers/posthog");
      return new PostHogAdapter();
    }
    case "plausible": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PlausibleAdapter } = require("./providers/plausible");
      return new PlausibleAdapter();
    }
    case "pirsch": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PirschAdapter } = require("./providers/pirsch");
      return new PirschAdapter();
    }
    case "umami": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { UmamiAdapter } = require("./providers/umami");
      return new UmamiAdapter();
    }
    case "vercel": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { VercelAnalyticsAdapter } = require("./providers/vercel");
      return new VercelAnalyticsAdapter();
    }
    case "vemetric": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { VemetricAdapter } = require("./providers/vemetric");
      return new VemetricAdapter();
    }
    default:
      throw new Error(`Unknown analytics provider: ${type}`);
  }
}

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Gets the currently configured analytics provider type.
 * Reads from NEXT_PUBLIC_ANALYTICS_PROVIDER env var.
 *
 * @returns The active provider type string
 */
export function getAnalyticsProviderType(): AnalyticsProvider {
  return (
    (process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER as AnalyticsProvider) ||
    DEFAULT_ANALYTICS_PROVIDER
  );
}

/**
 * Gets the currently configured analytics adapter.
 *
 * USAGE:
 * ```ts
 * const adapter = getAnalyticsAdapter();
 * adapter.trackEvent('signup', { method: 'google' });
 * ```
 *
 * The adapter is determined by the NEXT_PUBLIC_ANALYTICS_PROVIDER env var.
 * Defaults to 'datafast' if not set.
 *
 * @returns The configured AnalyticsAdapter instance
 */
export function getAnalyticsAdapter(): AnalyticsAdapter {
  const providerType = getAnalyticsProviderType();

  // Return cached instance if same provider
  if (adapterCache && cachedProviderType === providerType) {
    return adapterCache;
  }

  // Create and cache the adapter
  const adapter = createAdapter(providerType);
  adapterCache = adapter;
  cachedProviderType = providerType;

  return adapter;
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
      console.error("[Analytics] Failed to track event:", error);
    }
  }
}

/**
 * Track user signup.
 */
export function trackSignup(params?: {
  email?: string;
  method?: "email" | "google" | "github" | "magic_link";
  plan?: string;
}): void {
  trackEvent("signup", params);
}

/**
 * Track user login.
 */
export function trackLogin(params?: {
  method?: "email" | "google" | "github" | "magic_link";
}): void {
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
      console.error("[Analytics] Failed to identify user:", error);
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
      console.error("[Analytics] Failed to reset:", error);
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

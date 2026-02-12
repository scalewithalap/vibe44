/**
 * =============================================================================
 * ANALYTICS TYPES
 * =============================================================================
 *
 * Type definitions for the Universal Analytics Adapter.
 * Mirrors the payment adapter's strategy pattern for analytics providers.
 *
 * @module lib/analytics/types
 */

// =============================================================================
// PROVIDER TYPES
// =============================================================================

/**
 * Supported analytics providers.
 * Set via NEXT_PUBLIC_ANALYTICS_PROVIDER environment variable.
 */
export type AnalyticsProvider =
  | "datafast"
  | "google"
  | "mixpanel"
  | "posthog"
  | "plausible"
  | "pirsch"
  | "umami"
  | "vercel"
  | "vemetric";

/** Default provider when none is configured. */
export const DEFAULT_ANALYTICS_PROVIDER: AnalyticsProvider = "datafast";

// =============================================================================
// EVENT TYPES
// =============================================================================

/**
 * Custom event parameters for tracking.
 * Property names: lowercase, numbers, underscores, hyphens. Max 64 chars.
 * Property values: any string, max 255 chars.
 * Max 10 parameters per event.
 */
export interface EventParams {
  [key: string]: string | number | boolean;
}

// =============================================================================
// ADAPTER INTERFACE
// =============================================================================

/**
 * Script configuration for provider SDK loading.
 * Used by the AnalyticsProvider React component to inject `<Script>` tags.
 */
export interface AnalyticsScriptConfig {
  /** CDN URL for the provider's SDK script */
  src: string;

  /** Next.js Script loading strategy */
  strategy: "afterInteractive" | "lazyOnload";

  /** HTML data-* attributes for the script tag (e.g., data-website-id) */
  dataAttributes?: Record<string, string>;

  /** Optional inline init script (for GA4/Mixpanel/PostHog that need config) */
  inlineScript?: string;
}

/**
 * Universal Analytics Adapter interface.
 *
 * Every analytics provider implements this contract.
 * The entire app interacts with analytics through this interface,
 * NEVER through provider-specific globals directly.
 *
 * @example
 * ```ts
 * const adapter = getAnalyticsAdapter();
 * adapter.trackEvent("signup", { method: "google" });
 * adapter.identify(userId, { plan: "pro" });
 * ```
 */
export interface AnalyticsAdapter {
  /** Provider identifier */
  readonly name: AnalyticsProvider;

  /**
   * Returns Next.js Script component props for loading the provider's SDK.
   * Returns null if the provider has no external script (unlikely but possible).
   */
  getScriptProps(): AnalyticsScriptConfig | null;

  /**
   * Track a custom event.
   * @param name - Event name (lowercase, max 64 chars)
   * @param params - Optional event parameters (max 10 params)
   */
  trackEvent(name: string, params?: EventParams): void;

  /**
   * Track a page view (called on route change).
   * @param url - Current URL path
   * @param referrer - Previous URL path
   */
  trackPageView(url: string, referrer?: string): void;

  /**
   * Identify a user (post-login).
   * @param userId - Unique user identifier
   * @param traits - Optional user traits/properties
   */
  identify(
    userId: string,
    traits?: Record<string, string | number | boolean>,
  ): void;

  /**
   * Reset identity (logout). Clears user association.
   */
  reset(): void;
}

// =============================================================================
// ANALYTICS CONFIG
// =============================================================================

/**
 * Analytics configuration from environment variables.
 * Centralized in lib/config.ts — referenced here for type safety.
 */
export interface AnalyticsConfig {
  /** Active provider */
  provider: AnalyticsProvider;

  /** DataFast config */
  datafast?: { websiteId?: string };

  /** Google Analytics (GA4) config */
  google?: { measurementId?: string };

  /** Mixpanel config */
  mixpanel?: { token?: string };

  /** PostHog config */
  posthog?: { key?: string; host?: string };

  /** Plausible config */
  plausible?: { domain?: string };

  /** Pirsch config */
  pirsch?: { code?: string };

  /** Umami config */
  umami?: { websiteId?: string; host?: string };

  /** Vercel Analytics config (auto-detected, no env vars needed) */
  vercel?: Record<string, never>;

  /** Vemetric config */
  vemetric?: { token?: string };
}

// =============================================================================
// WINDOW GLOBALS
// =============================================================================

/** Extend Window interface for analytics provider globals */
declare global {
  interface Window {
    /** DataFast tracking function */
    datafast?: (eventName: string, params?: EventParams) => void;

    /** Plausible tracking function */
    plausible?: (eventName: string, options?: { props?: EventParams }) => void;

    /** Google Analytics */
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];

    /** PostHog */
    posthog?: {
      capture: (eventName: string, properties?: EventParams) => void;
      identify: (
        userId: string,
        properties?: Record<string, string | number | boolean>,
      ) => void;
      reset: () => void;
    };

    /** Mixpanel */
    mixpanel?: {
      track: (eventName: string, properties?: EventParams) => void;
      identify: (userId: string) => void;
      people: {
        set: (properties: Record<string, string | number | boolean>) => void;
      };
      reset: () => void;
      init: (token: string, config?: Record<string, unknown>) => void;
    };

    /** Pirsch */
    pirsch?: (
      eventName: string,
      options?: { duration?: number; meta?: EventParams },
    ) => void;

    /** Umami */
    umami?: {
      track: ((eventName: string, data?: EventParams) => void) &
        ((
          callback: (props: Record<string, unknown>) => Record<string, unknown>,
        ) => void) &
        (() => void);
      identify: (
        idOrData: string | Record<string, unknown>,
        data?: Record<string, unknown>,
      ) => void;
    };
  }
}

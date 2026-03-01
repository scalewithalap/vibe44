/**
 * =============================================================================
 * PAYMENT PROVIDER FACTORY
 * =============================================================================
 *
 * This is the SINGLE entry point for accessing payment functionality.
 * The entire app imports from here, NEVER from concrete provider files.
 *
 * CONFIGURATION:
 * Set PAYMENT_PROVIDER environment variable to switch providers:
 * - 'stripe' (default)
 * - 'polar'
 * - 'lemon-squeezy'
 * - 'dodo'
 * - 'creem'
 *
 * LOOSE COUPLING PRINCIPLE:
 * If you delete any provider file, just don't set that provider in env.
 * The app will still compile and run with remaining providers.
 *
 * @example
 * ```ts
 * import { getPaymentProvider, PaymentProvider } from '@/lib/payments';
 *
 * const provider = getPaymentProvider();
 * const result = await provider.createCheckoutSession({ ... });
 * ```
 * =============================================================================
 */

import type { PaymentProvider, PaymentProviderType } from "./types";
import { DEFAULT_PAYMENT_PROVIDER } from "./types";

// Re-export types for convenience
export type {
  PaymentProvider,
  PaymentProviderType,
  CheckoutParams,
  CheckoutResult,
  PortalResult,
  WebhookResult,
  Subscription,
  SubscriptionStatus,
  PricingTier,
  WebhookEventType,
  PaymentMethod,
} from "./types";

// =============================================================================
// PROVIDER REGISTRY
// =============================================================================

/**
 * Lazy-loaded provider instances.
 * We only import providers when they're actually requested.
 * This enables tree-shaking and prevents errors if a provider file is deleted.
 *
 * NOTE: In serverless environments (e.g. Vercel), this cache persists across
 * requests in warm containers. Each provider instance holds SDK client state
 * (API keys, session data). The cache is safe for concurrent reads, but
 * provider methods should not mutate shared instance state.
 */
const providerCache: Partial<Record<PaymentProviderType, PaymentProvider>> = {};

/**
 * Dynamically imports and instantiates a payment provider.
 * Uses dynamic imports so unused providers aren't bundled.
 *
 * @param type - The provider type to load
 * @returns The instantiated provider
 * @throws Error if provider is not available
 */
async function loadProvider(
  type: PaymentProviderType,
): Promise<PaymentProvider> {
  switch (type) {
    case "stripe": {
      const { StripeProvider } = await import("./providers/stripe");
      return new StripeProvider();
    }
    case "polar": {
      const { PolarProvider } = await import("./providers/polar");
      return new PolarProvider();
    }
    case "lemon-squeezy": {
      const { LemonSqueezyProvider } =
        await import("./providers/lemon-squeezy");
      return new LemonSqueezyProvider();
    }
    case "dodo": {
      const { DodoProvider } = await import("./providers/dodo");
      return new DodoProvider();
    }
    case "creem": {
      const { CreemProvider } = await import("./providers/creem");
      return new CreemProvider();
    }
    default:
      throw new Error(`Unknown payment provider: ${type}`);
  }
}

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Gets the currently configured payment provider.
 *
 * USAGE:
 * ```ts
 * const provider = await getPaymentProvider();
 * await provider.createCheckoutSession({ ... });
 * ```
 *
 * The provider is determined by the PAYMENT_PROVIDER environment variable.
 * Defaults to 'stripe' if not set.
 *
 * @returns The configured PaymentProvider instance
 */
export async function getPaymentProvider(): Promise<PaymentProvider> {
  const providerType =
    (process.env.PAYMENT_PROVIDER as PaymentProviderType) ||
    DEFAULT_PAYMENT_PROVIDER;

  // Return cached instance if available
  if (providerCache[providerType]) {
    return providerCache[providerType]!;
  }

  // Load and cache the provider
  const provider = await loadProvider(providerType);
  providerCache[providerType] = provider;

  return provider;
}

/**
 * Gets a specific payment provider by type.
 * Useful when you need to interact with multiple providers.
 *
 * @param type - The provider type to get
 * @returns The requested PaymentProvider instance
 */
export async function getPaymentProviderByType(
  type: PaymentProviderType,
): Promise<PaymentProvider> {
  if (providerCache[type]) {
    return providerCache[type]!;
  }

  const provider = await loadProvider(type);
  providerCache[type] = provider;

  return provider;
}

/**
 * Gets the currently configured provider type.
 *
 * @returns The provider type string
 */
export function getPaymentProviderType(): PaymentProviderType {
  return (
    (process.env.PAYMENT_PROVIDER as PaymentProviderType) ||
    DEFAULT_PAYMENT_PROVIDER
  );
}

/**
 * Checks if a specific provider is available (configured via env).
 *
 * @param type - The provider to check
 * @returns True if this is the active provider
 */
export function isProviderActive(type: PaymentProviderType): boolean {
  return getPaymentProviderType() === type;
}

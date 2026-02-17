/**
 * =============================================================================
 * PAYMENT UTILITIES
 * =============================================================================
 *
 * Shared utility functions for payment providers.
 *
 * @module lib/payments/utils
 * =============================================================================
 */

/**
 * Maps a product/variant name to a subscription tier.
 *
 * Used by Stripe, Polar, and Lemon Squeezy providers for one-time purchase
 * tier resolution. Dodo and Creem use product-ID-based resolution instead.
 *
 * @param productName - The product or variant name from the payment provider
 * @returns The subscription tier: "pro" | "agency" | "starter"
 */
export function mapProductNameToTier(productName: string): string {
  const name = productName.toLowerCase();

  if (
    name.includes("pro") ||
    name.includes("premium") ||
    name.includes("lifetime")
  ) {
    return "pro";
  }

  if (name.includes("agency") || name.includes("enterprise")) {
    return "agency";
  }

  return "starter";
}

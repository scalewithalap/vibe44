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

import { PRICING_TIERS, getDefaultTierId } from "@/lib/config/pricing";

/**
 * Maps a product/variant name to a subscription tier by dynamically matching
 * against tier IDs and display names from PRICING_TIERS.
 *
 * Used by Stripe, Polar, and Lemon Squeezy providers for one-time purchase
 * tier resolution via product name matching. Dodo and Creem use product-ID-based
 * resolution instead (see resolveProductIdToTier in each provider).
 *
 * Algorithm:
 * 1. Collect all paid tiers (price > 0), sorted by monthly price ascending.
 *    This ensures cheaper tiers are matched first — a product named
 *    "Starter Pro" matches "Starter" rather than false-upgrading to "Pro".
 * 2. For each tier, check if the product name contains the tier ID or
 *    the tier display name (case-insensitive).
 * 3. Return the first match, or the default tier if nothing matches.
 *
 * @param productName - The product or variant name from the payment provider
 * @returns The matching tier ID from PRICING_TIERS
 */
export function mapProductNameToTier(productName: string): string {
  const name = productName.toLowerCase();

  // Collect paid tiers, sorted by price ascending (cheapest first → safest match)
  const paidTiers = Object.entries(PRICING_TIERS)
    .filter(([, tier]) => tier.monthlyPriceInCents > 0)
    .sort(([, a], [, b]) => a.monthlyPriceInCents - b.monthlyPriceInCents);

  for (const [tierId, tierConfig] of paidTiers) {
    if (
      name.includes(tierId.toLowerCase()) ||
      name.includes(tierConfig.name.toLowerCase())
    ) {
      return tierId;
    }
  }

  return getDefaultTierId();
}

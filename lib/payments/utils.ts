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
import { log } from "@/lib/system/logger";

/**
 * Maps a product/variant name to a subscription tier by dynamically matching
 * against tier IDs, display names, and `highIntentAliases` from PRICING_TIERS.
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
 * 3. Check each tier's `highIntentAliases` array (from config) for a match —
 *    e.g. aliases like "premium", "agency", or "enterprise" on the highest
 *    tier ensure correct mapping without hardcoded keyword lists.
 * 4. Return the first paid tier if nothing matches. This utility is only used
 *    for paid payment-provider product names, so falling back to the free tier
 *    would under-grant a completed purchase.
 *
 * @param productName - The product or variant name from the payment provider
 * @returns The matching tier ID from PRICING_TIERS
 */
export function mapProductNameToTier(productName: string): string {
  log.warn(
    `[mapProductNameToTier] Falling back to product-name tier resolution for "${productName || "(empty)"}". ` +
      "Configure provider metadata tierId or price/product IDs to avoid string-based tier matching.",
  );

  const name = productName.toLowerCase();

  // Collect paid tiers, sorted by price ascending (cheapest first → safest match)
  const paidTiers = Object.entries(PRICING_TIERS)
    .filter(([, tier]) => tier.monthlyPriceInCents > 0)
    .sort(([, a], [, b]) => a.monthlyPriceInCents - b.monthlyPriceInCents);

  if (paidTiers.length === 0) {
    return getDefaultTierId();
  }

  // Pass 1: Match tier ID or display name
  for (const [tierId, tierConfig] of paidTiers) {
    if (
      name.includes(tierId.toLowerCase()) ||
      name.includes(tierConfig.name.toLowerCase())
    ) {
      return tierId;
    }
  }

  // Pass 2: Match highIntentAliases (config-driven, no hardcoded keywords)
  for (const [tierId, tierConfig] of paidTiers) {
    if (
      tierConfig.highIntentAliases?.some((alias) =>
        name.includes(alias.toLowerCase()),
      )
    ) {
      return tierId;
    }
  }

  return paidTiers[0]?.[0] ?? getDefaultTierId();
}

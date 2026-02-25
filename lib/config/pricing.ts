/**
 * =============================================================================
 * PRICING TIERS
 * =============================================================================
 *
 * Single source of truth for all subscription plans.
 *
 * HOW TO ADD/REMOVE/RENAME TIERS:
 * 1. Edit the `PRICING_TIERS` object below
 * 2. Set `isDefault: true` on exactly ONE tier (the free/fallback tier)
 * 3. Add the provider-specific price/product IDs from your dashboard
 * 4. Done — all validations, rate limits, and billing adapt automatically
 *
 * =============================================================================
 */

// =============================================================================
// TYPES
// =============================================================================

/**
 * Pricing tier ID — any string key defined in `PRICING_TIERS`.
 * NOT a hardcoded union; buyers define their own tier names.
 */
export type PricingTierId = string;

/**
 * Billing interval options.
 */
export type BillingInterval = "month" | "year" | "one_time";

/**
 * Pricing tier definition.
 */
export interface PricingTierConfig {
  /** Internal tier ID (must match the key in PRICING_TIERS) */
  id: string;

  /** Display name */
  name: string;

  /** Short description */
  description: string;

  /** Monthly price in cents (0 for free) */
  monthlyPriceInCents: number;

  /** Yearly price in cents (0 for free) */
  yearlyPriceInCents: number;

  /** One-time lifetime price in cents (optional) */
  lifetimePriceInCents?: number;

  /** Stripe Price IDs */
  stripe?: {
    monthlyPriceId?: string;
    yearlyPriceId?: string;
    lifetimePriceId?: string;
  };

  /** Polar Product IDs */
  polar?: {
    monthlyProductId?: string;
    yearlyProductId?: string;
    lifetimeProductId?: string;
  };

  /** LemonSqueezy Variant IDs */
  lemonSqueezy?: {
    monthlyVariantId?: string;
    yearlyVariantId?: string;
    lifetimeVariantId?: string;
  };

  /** Dodo Payments Product IDs */
  dodo?: {
    monthlyProductId?: string;
    yearlyProductId?: string;
    lifetimeProductId?: string;
  };

  /** Creem Product IDs */
  creem?: {
    monthlyProductId?: string;
    yearlyProductId?: string;
    lifetimeProductId?: string;
  };

  /** Features included in this tier */
  features: string[];

  /** Feature limits */
  limits: {
    /** Max projects (-1 for unlimited) */
    projects: number;
    /** Max team members (-1 for unlimited) */
    teamMembers: number;
    /** Max API requests per day (-1 for unlimited) */
    apiRequestsPerDay: number;
    /** Max storage in MB (-1 for unlimited) */
    storageMB: number;
  };

  /**
   * Rate limit configuration for this tier.
   * If omitted, defaults to { requests: 100, window: "1 d" }.
   */
  rateLimit?: {
    /** Max requests in the window */
    requests: number;
    /** Sliding window duration (e.g. "1 d", "1 h", "1 m") */
    window: string;
  };

  /**
   * Usage-based credits included with this tier.
   * Only relevant when `config.billing.credits.enabled` is true.
   * Defaults to 0 if omitted.
   */
  credits?: number;

  /** Is this the most popular/recommended tier? */
  isPopular?: boolean;

  /** Is this tier available for purchase? */
  isAvailable: boolean;

  /**
   * Is this the default/fallback tier?
   * Exactly ONE tier should have this set to `true`.
   * Used as the fallback when no subscription is active.
   */
  isDefault?: boolean;
}

// =============================================================================
// TIER DEFINITIONS
// =============================================================================

/**
 * All pricing tiers.
 *
 * This is the SINGLE SOURCE OF TRUTH for subscription plans.
 * To add a new plan, add a new key here. To remove one, delete it.
 * All validations, rate limits, and billing logic adapt automatically.
 */
export const PRICING_TIERS: Record<string, PricingTierConfig> = {
  free: {
    id: "free",
    name: "Free",
    description: "Perfect for getting started",
    monthlyPriceInCents: 0,
    yearlyPriceInCents: 0,
    features: [
      "Up to 3 projects",
      "Basic analytics",
      "Community support",
      "1GB storage",
    ],
    limits: {
      projects: 3,
      teamMembers: 1,
      apiRequestsPerDay: 100,
      storageMB: 1024,
    },
    rateLimit: { requests: 100, window: "1 d" },
    credits: 100,
    isAvailable: true,
    isDefault: true,
  },

  starter: {
    id: "starter",
    name: "Starter",
    description: "For indie hackers and solo founders.",
    monthlyPriceInCents: 2900, // $29/month
    yearlyPriceInCents: 29000, // $290/year (save ~17%)
    lifetimePriceInCents: 49900, // $499 lifetime
    stripe: {
      monthlyPriceId: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID,
      yearlyPriceId: process.env.STRIPE_STARTER_YEARLY_PRICE_ID,
      lifetimePriceId: process.env.STRIPE_STARTER_LIFETIME_PRICE_ID,
    },
    polar: {
      monthlyProductId: process.env.POLAR_STARTER_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.POLAR_STARTER_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.POLAR_STARTER_LIFETIME_PRODUCT_ID,
    },
    lemonSqueezy: {
      monthlyVariantId: process.env.LEMONSQUEEZY_STARTER_MONTHLY_VARIANT_ID,
      yearlyVariantId: process.env.LEMONSQUEEZY_STARTER_YEARLY_VARIANT_ID,
      lifetimeVariantId: process.env.LEMONSQUEEZY_STARTER_LIFETIME_VARIANT_ID,
    },
    dodo: {
      monthlyProductId: process.env.DODO_STARTER_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.DODO_STARTER_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.DODO_STARTER_LIFETIME_PRODUCT_ID,
    },
    creem: {
      monthlyProductId: process.env.CREEM_STARTER_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.CREEM_STARTER_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.CREEM_STARTER_LIFETIME_PRODUCT_ID,
    },
    features: [
      "Up to 10 projects",
      "Advanced analytics",
      "Email support",
      "5GB storage",
      "Custom domains",
    ],
    limits: {
      projects: 10,
      teamMembers: 1,
      apiRequestsPerDay: 1000,
      storageMB: 5120,
    },
    rateLimit: { requests: 1000, window: "1 d" },
    credits: 1000,
    isPopular: true,
    isAvailable: true,
  },

  pro: {
    id: "pro",
    name: "Pro",
    description: "For small agencies and teams",
    monthlyPriceInCents: 4900, // $49/month
    yearlyPriceInCents: 49000, // $490/year (save ~17%)
    lifetimePriceInCents: 99900, // $999 lifetime
    stripe: {
      monthlyPriceId: process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
      yearlyPriceId: process.env.STRIPE_PRO_YEARLY_PRICE_ID,
      lifetimePriceId: process.env.STRIPE_PRO_LIFETIME_PRICE_ID,
    },
    polar: {
      monthlyProductId: process.env.POLAR_PRO_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.POLAR_PRO_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.POLAR_PRO_LIFETIME_PRODUCT_ID,
    },
    lemonSqueezy: {
      monthlyVariantId: process.env.LEMONSQUEEZY_PRO_MONTHLY_VARIANT_ID,
      yearlyVariantId: process.env.LEMONSQUEEZY_PRO_YEARLY_VARIANT_ID,
      lifetimeVariantId: process.env.LEMONSQUEEZY_PRO_LIFETIME_VARIANT_ID,
    },
    dodo: {
      monthlyProductId: process.env.DODO_PRO_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.DODO_PRO_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.DODO_PRO_LIFETIME_PRODUCT_ID,
    },
    creem: {
      monthlyProductId: process.env.CREEM_PRO_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.CREEM_PRO_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.CREEM_PRO_LIFETIME_PRODUCT_ID,
    },
    features: [
      "Unlimited projects",
      "Advanced analytics",
      "Priority email support",
      "25GB storage",
      "Custom domains",
      "API access",
      "Team collaboration (up to 5)",
    ],
    limits: {
      projects: -1,
      teamMembers: 5,
      apiRequestsPerDay: 10000,
      storageMB: 25600,
    },
    rateLimit: { requests: 10000, window: "1 d" },
    credits: 10000,
    isAvailable: true,
  },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/** Cached default tier ID — computed once on first access. */
let _defaultTierId: string | null = null;

/**
 * Get the default/fallback tier ID.
 * Returns the first tier with `isDefault: true`,
 * or the first tier with price 0, or the first tier in the config.
 */
export function getDefaultTierId(): string {
  if (_defaultTierId !== null) return _defaultTierId;

  const entries = Object.entries(PRICING_TIERS);

  // 1. Explicit isDefault
  const explicit = entries.find(([, t]) => t.isDefault);
  if (explicit) {
    _defaultTierId = explicit[0];
    return _defaultTierId;
  }

  // 2. First free tier
  const freeTier = entries.find(([, t]) => t.monthlyPriceInCents === 0);
  if (freeTier) {
    _defaultTierId = freeTier[0];
    return _defaultTierId;
  }

  // 3. Absolute fallback — first tier
  _defaultTierId = entries[0]?.[0] ?? "free";
  return _defaultTierId;
}

/**
 * Get all tier IDs defined in the config.
 */
export function getTierIds(): string[] {
  return Object.keys(PRICING_TIERS);
}

/**
 * Check if a string is a valid tier ID.
 */
export function isValidTierId(id: string): boolean {
  return id in PRICING_TIERS;
}

/**
 * Get a Zod-compatible enum tuple from the tier IDs.
 * Returns `[firstId, ...restIds]` as required by `z.enum()`.
 */
export function getTierZodEnum(): [string, ...string[]] {
  const ids = getTierIds();
  if (ids.length === 0) {
    throw new Error("[pricing] PRICING_TIERS must have at least one tier");
  }
  return ids as [string, ...string[]];
}

/**
 * Get a pricing tier by ID.
 */
export function getPricingTier(id: string): PricingTierConfig | undefined {
  return PRICING_TIERS[id];
}

/**
 * Get all available pricing tiers.
 */
export function getAvailableTiers(): PricingTierConfig[] {
  return Object.values(PRICING_TIERS).filter((tier) => tier.isAvailable);
}

/**
 * Get the rate limit config for a tier.
 * Falls back to a sensible default if not configured.
 */
export function getTierRateLimit(tierId: string): {
  requests: number;
  window: string;
} {
  const tier = PRICING_TIERS[tierId];
  return tier?.rateLimit ?? { requests: 100, window: "1 d" };
}

/**
 * Get the usage credits for a tier.
 */
export function getTierCredits(tierId: string): number {
  return PRICING_TIERS[tierId]?.credits ?? 0;
}

/**
 * Get the price ID for a tier based on the current payment provider.
 */
export function getPriceId(
  tierId: string,
  interval: BillingInterval,
  provider: "stripe" | "polar" | "lemon-squeezy" | "dodo" | "creem",
): string | undefined {
  const tier = PRICING_TIERS[tierId];
  if (!tier) return undefined;

  switch (provider) {
    case "stripe":
      if (interval === "month") return tier.stripe?.monthlyPriceId;
      if (interval === "year") return tier.stripe?.yearlyPriceId;
      if (interval === "one_time") return tier.stripe?.lifetimePriceId;
      break;
    case "polar":
      if (interval === "month") return tier.polar?.monthlyProductId;
      if (interval === "year") return tier.polar?.yearlyProductId;
      if (interval === "one_time") return tier.polar?.lifetimeProductId;
      break;
    case "lemon-squeezy":
      if (interval === "month") return tier.lemonSqueezy?.monthlyVariantId;
      if (interval === "year") return tier.lemonSqueezy?.yearlyVariantId;
      if (interval === "one_time") return tier.lemonSqueezy?.lifetimeVariantId;
      break;
    case "dodo":
      if (interval === "month") return tier.dodo?.monthlyProductId;
      if (interval === "year") return tier.dodo?.yearlyProductId;
      if (interval === "one_time") return tier.dodo?.lifetimeProductId;
      break;
    case "creem":
      if (interval === "month") return tier.creem?.monthlyProductId;
      if (interval === "year") return tier.creem?.yearlyProductId;
      if (interval === "one_time") return tier.creem?.lifetimeProductId;
      break;
  }
  return undefined;
}

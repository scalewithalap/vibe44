/**
 * =============================================================================
 * PRICING TIERS
 * =============================================================================
 *
 * Pricing types, tier definitions, and helper functions.
 *
 * =============================================================================
 */

// =============================================================================
// TYPES
// =============================================================================

/**
 * Available pricing tier IDs.
 */
export type PricingTierId = "free" | "starter" | "pro";

/**
 * Billing interval options.
 */
export type BillingInterval = "month" | "year" | "one_time";

/**
 * Pricing tier definition.
 */
export interface PricingTierConfig {
  /** Internal tier ID */
  id: PricingTierId;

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

  /** Is this the most popular/recommended tier? */
  isPopular?: boolean;

  /** Is this tier available for purchase? */
  isAvailable: boolean;
}

// =============================================================================
// TIER DEFINITIONS
// =============================================================================

/**
 * All pricing tiers.
 * Update the provider-specific IDs when you create products/prices.
 */
export const PRICING_TIERS: Record<PricingTierId, PricingTierConfig> = {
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
    isAvailable: true,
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
    isAvailable: true,
  },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get a pricing tier by ID.
 */
export function getPricingTier(id: PricingTierId): PricingTierConfig {
  return PRICING_TIERS[id];
}

/**
 * Get all available pricing tiers.
 */
export function getAvailableTiers(): PricingTierConfig[] {
  return Object.values(PRICING_TIERS).filter((tier) => tier.isAvailable);
}

/**
 * Get the price ID for a tier based on the current payment provider.
 */
export function getPriceId(
  tierId: PricingTierId,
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

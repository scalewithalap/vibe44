import {
  PRICING_TIERS,
  TIER_IDS,
  type PricingTierConfig,
} from "@/lib/config/pricing";
import {
  isLifetimePurchasesEnabled,
  isSubscriptionsEnabled,
} from "@/lib/config/app";
import type { PaymentProviderType } from "./types";
import { DEFAULT_PAYMENT_PROVIDER } from "./types";

// Payment readiness is evaluated from local configuration only. Runtime health
// callers must not contact payment providers or expose secret values just to
// decide whether the deployment is configured.
export interface PaymentProviderReadiness {
  provider: PaymentProviderType;
  missingEnvVars: string[];
}

const PROVIDER_ENV_VARS: Record<PaymentProviderType, string[]> = {
  stripe: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
  polar: ["POLAR_API_KEY", "POLAR_WEBHOOK_SECRET"],
  "lemon-squeezy": ["LEMONSQUEEZY_API_KEY", "LEMONSQUEEZY_WEBHOOK_SECRET"],
  dodo: ["DODO_API_KEY", "DODO_WEBHOOK_SECRET"],
  creem: ["CREEM_API_KEY", "CREEM_WEBHOOK_SECRET"],
};

const TIER_ENV_SEGMENTS: Record<string, string> = {
  [TIER_IDS.TIER_TWO]: "TIER_TWO",
  [TIER_IDS.TIER_THREE]: "TIER_THREE",
};

// Each provider uses different dashboard nouns for the same commercial tier
// mapping. Keeping the names explicit prevents readiness checks from accepting
// a valid-looking variable that the selected provider will never read.
const PROVIDER_PRICE_ENV = {
  stripe: {
    monthly: (tier: string) => `STRIPE_${tier}_MONTHLY_PRICE_ID`,
    yearly: (tier: string) => `STRIPE_${tier}_YEARLY_PRICE_ID`,
    lifetime: (tier: string) => `STRIPE_${tier}_LIFETIME_PRICE_ID`,
  },
  polar: {
    monthly: (tier: string) => `POLAR_${tier}_MONTHLY_PRODUCT_ID`,
    yearly: (tier: string) => `POLAR_${tier}_YEARLY_PRODUCT_ID`,
    lifetime: (tier: string) => `POLAR_${tier}_LIFETIME_PRODUCT_ID`,
  },
  "lemon-squeezy": {
    monthly: (tier: string) => `LEMONSQUEEZY_${tier}_MONTHLY_VARIANT_ID`,
    yearly: (tier: string) => `LEMONSQUEEZY_${tier}_YEARLY_VARIANT_ID`,
    lifetime: (tier: string) => `LEMONSQUEEZY_${tier}_LIFETIME_VARIANT_ID`,
  },
  dodo: {
    monthly: (tier: string) => `DODO_${tier}_MONTHLY_PRODUCT_ID`,
    yearly: (tier: string) => `DODO_${tier}_YEARLY_PRODUCT_ID`,
    lifetime: (tier: string) => `DODO_${tier}_LIFETIME_PRODUCT_ID`,
  },
  creem: {
    monthly: (tier: string) => `CREEM_${tier}_MONTHLY_PRODUCT_ID`,
    yearly: (tier: string) => `CREEM_${tier}_YEARLY_PRODUCT_ID`,
    lifetime: (tier: string) => `CREEM_${tier}_LIFETIME_PRODUCT_ID`,
  },
} satisfies Record<
  PaymentProviderType,
  Record<"monthly" | "yearly" | "lifetime", (tier: string) => string>
>;

/**
 * Builds the missing-variable list required for the active payment provider.
 *
 * The public health route only consumes the aggregate status. Admin-only health
 * surfaces can show the missing variable names so deploys fail visibly without
 * leaking configured secret values.
 */
export function getPaymentProviderReadiness(
  selectedProvider: string | undefined = process.env.PAYMENT_PROVIDER,
): PaymentProviderReadiness {
  const provider = normalizePaymentProvider(selectedProvider);
  const required = new Set(PROVIDER_ENV_VARS[provider]);

  for (const tier of Object.values(PRICING_TIERS)) {
    if (!shouldCheckTier(tier)) continue;

    const tierSegment = TIER_ENV_SEGMENTS[tier.id] ?? toEnvSegment(tier.id);
    const envNames = PROVIDER_PRICE_ENV[provider];

    if (isSubscriptionsEnabled()) {
      if (tier.monthlyPriceInCents > 0)
        required.add(envNames.monthly(tierSegment));
      if (tier.yearlyPriceInCents > 0)
        required.add(envNames.yearly(tierSegment));
    }

    if (
      isLifetimePurchasesEnabled() &&
      tier.lifetimePriceInCents &&
      tier.lifetimePriceInCents > 0
    ) {
      required.add(envNames.lifetime(tierSegment));
    }
  }

  return {
    provider,
    missingEnvVars: [...required].filter((name) => !process.env[name]),
  };
}

// Unknown provider strings fall back to the app default so a typo cannot make
// payment readiness appear disabled or irrelevant.
function normalizePaymentProvider(
  provider: string | undefined,
): PaymentProviderType {
  if (
    provider === "stripe" ||
    provider === "polar" ||
    provider === "lemon-squeezy" ||
    provider === "dodo" ||
    provider === "creem"
  ) {
    return provider;
  }

  return DEFAULT_PAYMENT_PROVIDER;
}

// Default/free or unavailable tiers do not require provider product IDs. Paid
// subscription and lifetime tiers do, because checkout cannot be created safely
// without a provider-specific product mapping.
function shouldCheckTier(tier: PricingTierConfig): boolean {
  if (tier.isDefault) return false;
  if (tier.isAvailable === false) return false;

  return (
    tier.monthlyPriceInCents > 0 ||
    tier.yearlyPriceInCents > 0 ||
    !!tier.lifetimePriceInCents
  );
}

// Custom tier IDs are converted into the same env-var segment convention used
// by the built-in tiers.
function toEnvSegment(tierId: string): string {
  return tierId
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toUpperCase();
}

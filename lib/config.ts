/**
 * =============================================================================
 * APPLICATION CONFIGURATION — BARREL EXPORT
 * =============================================================================
 *
 * Re-exports all config from domain-specific files.
 * Central import path — use `from "@/lib/config"` for all config access.
 *
 * Domain files:
 * - config/app.ts         — Global config object (metadata, features, billing, etc.)
 * - config/pricing.ts     — Pricing types, tier definitions, helper functions
 * - config/environment.ts — Dev mode, rate limit, caching guards
 *
 * =============================================================================
 */

export { config } from "./config/app";

export type {
  PricingTierId,
  BillingInterval,
  PricingTierConfig,
  TierIdValue,
} from "./config/pricing";

export {
  TIER_IDS,
  PRICING_TIERS,
  getPricingTier,
  getAvailableTiers,
  getPriceId,
  getTierIds,
  getDefaultTierId,
  isValidTierId,
  isDefaultTier,
  isPaidTier,
  isHighestTier,
  getTierBadgeClasses,
  getTierZodEnum,
  getTierRateLimit,
  getTierCredits,
} from "./config/pricing";

export {
  isCreditsEnabled,
  isSeatsEnabled,
  isSubscriptionsEnabled,
  isLifetimePurchasesEnabled,
  isDigitalProductsEnabled,
  isOrganizationsEnabled,
  isTrialEnabled,
  isAnalyticsEnabled,
  isStorageEnabled,
  isEmailEnabled,
  isAiChatEnabled,
  isVoiceEnabled,
  isSTTEnabled,
} from "./config/app";

export {
  isDevMode,
  getEnvironment,
  shouldEnforceRateLimit,
  isRateLimitConfigured,
  shouldEnableCache,
  IMPERSONATION_MAX_AGE_SECONDS,
  EMAIL_DELIVERABILITY_CHECKLIST,
} from "./config/environment";

export type { DigitalProduct } from "./config/products";

export {
  DIGITAL_PRODUCTS,
  DEFAULT_DOWNLOAD_EXPIRY_HOURS,
  getDigitalProduct,
  getActiveProducts,
  getProductPriceId,
} from "./config/products";

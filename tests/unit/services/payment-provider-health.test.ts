/**
 * =============================================================================
 * PAYMENT PROVIDER HEALTH CHECK UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/system/health.ts — checkPaymentProvider.
 * Validates env var detection for all 5 payment providers.
 * Mocks @/lib/db to avoid DATABASE_URL requirement at import time.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock the database module to prevent DATABASE_URL validation at import
vi.mock("@/lib/db", () => ({
  db: {},
}));

describe("checkPaymentProvider", () => {
  function stubStripeTierIds() {
    vi.stubEnv("STRIPE_TIER_TWO_MONTHLY_PRICE_ID", "price_starter_monthly");
    vi.stubEnv("STRIPE_TIER_TWO_YEARLY_PRICE_ID", "price_starter_yearly");
    vi.stubEnv("STRIPE_TIER_TWO_LIFETIME_PRICE_ID", "price_starter_lifetime");
    vi.stubEnv("STRIPE_TIER_THREE_MONTHLY_PRICE_ID", "price_pro_monthly");
    vi.stubEnv("STRIPE_TIER_THREE_YEARLY_PRICE_ID", "price_pro_yearly");
    vi.stubEnv("STRIPE_TIER_THREE_LIFETIME_PRICE_ID", "price_pro_lifetime");
  }

  function stubPolarTierIds() {
    vi.stubEnv("POLAR_TIER_TWO_MONTHLY_PRODUCT_ID", "polar_starter_monthly");
    vi.stubEnv("POLAR_TIER_TWO_YEARLY_PRODUCT_ID", "polar_starter_yearly");
    vi.stubEnv("POLAR_TIER_TWO_LIFETIME_PRODUCT_ID", "polar_starter_lifetime");
    vi.stubEnv("POLAR_TIER_THREE_MONTHLY_PRODUCT_ID", "polar_pro_monthly");
    vi.stubEnv("POLAR_TIER_THREE_YEARLY_PRODUCT_ID", "polar_pro_yearly");
    vi.stubEnv("POLAR_TIER_THREE_LIFETIME_PRODUCT_ID", "polar_pro_lifetime");
  }

  function stubLemonSqueezyTierIds() {
    vi.stubEnv(
      "LEMONSQUEEZY_TIER_TWO_MONTHLY_VARIANT_ID",
      "ls_starter_monthly",
    );
    vi.stubEnv("LEMONSQUEEZY_TIER_TWO_YEARLY_VARIANT_ID", "ls_starter_yearly");
    vi.stubEnv(
      "LEMONSQUEEZY_TIER_TWO_LIFETIME_VARIANT_ID",
      "ls_starter_lifetime",
    );
    vi.stubEnv("LEMONSQUEEZY_TIER_THREE_MONTHLY_VARIANT_ID", "ls_pro_monthly");
    vi.stubEnv("LEMONSQUEEZY_TIER_THREE_YEARLY_VARIANT_ID", "ls_pro_yearly");
    vi.stubEnv(
      "LEMONSQUEEZY_TIER_THREE_LIFETIME_VARIANT_ID",
      "ls_pro_lifetime",
    );
  }

  function stubDodoTierIds() {
    vi.stubEnv("DODO_TIER_TWO_MONTHLY_PRODUCT_ID", "dodo_starter_monthly");
    vi.stubEnv("DODO_TIER_TWO_YEARLY_PRODUCT_ID", "dodo_starter_yearly");
    vi.stubEnv("DODO_TIER_TWO_LIFETIME_PRODUCT_ID", "dodo_starter_lifetime");
    vi.stubEnv("DODO_TIER_THREE_MONTHLY_PRODUCT_ID", "dodo_pro_monthly");
    vi.stubEnv("DODO_TIER_THREE_YEARLY_PRODUCT_ID", "dodo_pro_yearly");
    vi.stubEnv("DODO_TIER_THREE_LIFETIME_PRODUCT_ID", "dodo_pro_lifetime");
  }

  function stubCreemTierIds() {
    vi.stubEnv("CREEM_TIER_TWO_MONTHLY_PRODUCT_ID", "creem_starter_monthly");
    vi.stubEnv("CREEM_TIER_TWO_YEARLY_PRODUCT_ID", "creem_starter_yearly");
    vi.stubEnv("CREEM_TIER_TWO_LIFETIME_PRODUCT_ID", "creem_starter_lifetime");
    vi.stubEnv("CREEM_TIER_THREE_MONTHLY_PRODUCT_ID", "creem_pro_monthly");
    vi.stubEnv("CREEM_TIER_THREE_YEARLY_PRODUCT_ID", "creem_pro_yearly");
    vi.stubEnv("CREEM_TIER_THREE_LIFETIME_PRODUCT_ID", "creem_pro_lifetime");
  }

  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // ===========================================================================
  // STRIPE (DEFAULT)
  // ===========================================================================

  describe("stripe (default)", () => {
    it("should return healthy when all Stripe env vars are set", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "stripe");
      vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_123");
      vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_123");
      stubStripeTierIds();
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("healthy");
      expect(result.message).toContain("stripe");
    });

    it("should return unhealthy when Stripe secret key is missing", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "stripe");
      vi.stubEnv("STRIPE_SECRET_KEY", "");
      vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_123");
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("unhealthy");
      expect(result.message).toContain("STRIPE_SECRET_KEY");
    });

    it("should default to stripe when PAYMENT_PROVIDER is not set", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "");
      vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_123");
      vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_123");
      stubStripeTierIds();
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("healthy");
    });
  });

  // ===========================================================================
  // POLAR
  // ===========================================================================

  describe("polar", () => {
    it("should return healthy when Polar env vars are set", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "polar");
      vi.stubEnv("POLAR_API_KEY", "pat_123");
      vi.stubEnv("POLAR_WEBHOOK_SECRET", "wh_123");
      stubPolarTierIds();
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("healthy");
      expect(result.message).toContain("polar");
    });

    it("should return unhealthy when Polar webhook secret is missing", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "polar");
      vi.stubEnv("POLAR_API_KEY", "pat_123");
      vi.stubEnv("POLAR_WEBHOOK_SECRET", "");
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("unhealthy");
      expect(result.message).toContain("POLAR_WEBHOOK_SECRET");
    });
  });

  // ===========================================================================
  // LEMON SQUEEZY
  // ===========================================================================

  describe("lemon-squeezy", () => {
    it("should return healthy when LemonSqueezy env vars are set", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "lemon-squeezy");
      vi.stubEnv("LEMONSQUEEZY_API_KEY", "key_123");
      vi.stubEnv("LEMONSQUEEZY_WEBHOOK_SECRET", "wh_123");
      stubLemonSqueezyTierIds();
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("healthy");
    });
  });

  // ===========================================================================
  // DODO
  // ===========================================================================

  describe("dodo", () => {
    it("should return healthy when Dodo env vars are set", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "dodo");
      vi.stubEnv("DODO_API_KEY", "key_123");
      vi.stubEnv("DODO_WEBHOOK_SECRET", "wh_123");
      stubDodoTierIds();
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("healthy");
    });
  });

  // ===========================================================================
  // CREEM
  // ===========================================================================

  describe("creem", () => {
    it("should return healthy when Creem env vars are set", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "creem");
      vi.stubEnv("CREEM_API_KEY", "key_123");
      vi.stubEnv("CREEM_WEBHOOK_SECRET", "wh_123");
      stubCreemTierIds();
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("healthy");
    });
  });

  // ===========================================================================
  // ALL MISSING
  // ===========================================================================

  describe("all missing", () => {
    it("should list all missing env vars in the message", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "stripe");
      vi.stubEnv("STRIPE_SECRET_KEY", "");
      vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");
      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();
      expect(result.status).toBe("unhealthy");
      expect(result.message).toContain("STRIPE_SECRET_KEY");
      expect(result.message).toContain("STRIPE_WEBHOOK_SECRET");
    });
  });

  describe("pricing IDs", () => {
    it("should return unhealthy when selected provider tier price IDs are missing", async () => {
      vi.stubEnv("PAYMENT_PROVIDER", "stripe");
      vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_123");
      vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_123");
      vi.stubEnv("STRIPE_TIER_TWO_MONTHLY_PRICE_ID", "");

      const { checkPaymentProvider } = await import("@/lib/system/health");
      const result = await checkPaymentProvider();

      expect(result.status).toBe("unhealthy");
      expect(result.message).toContain("STRIPE_TIER_TWO_MONTHLY_PRICE_ID");
    });
  });
});

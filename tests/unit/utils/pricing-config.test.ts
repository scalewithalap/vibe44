/**
 * =============================================================================
 * PRICING CONFIG UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/config/pricing.ts — getPricingTier, getTierRateLimit,
 * getTierCredits, getAvailableTiers.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import {
  getPricingTier,
  getTierRateLimit,
  getTierCredits,
  getAvailableTiers,
  getTierIds,
} from "@/lib/config/pricing";

// =============================================================================
// TESTS
// =============================================================================

describe("Pricing Config", () => {
  // ---------------------------------------------------------------------------
  // getPricingTier
  // ---------------------------------------------------------------------------

  describe("getPricingTier", () => {
    it("should return a valid config for 'free' tier", () => {
      const tier = getPricingTier("free");
      expect(tier).toBeDefined();
      expect(tier!.id).toBe("free");
      expect(tier!.name).toBeDefined();
    });

    it("should return a valid config for 'starter' tier", () => {
      const tier = getPricingTier("starter");
      expect(tier).toBeDefined();
      expect(tier!.id).toBe("starter");
    });

    it("should return a valid config for 'pro' tier", () => {
      const tier = getPricingTier("pro");
      expect(tier).toBeDefined();
      expect(tier!.id).toBe("pro");
    });

    it("should return undefined for a non-existent tier", () => {
      const tier = getPricingTier("nonexistent");
      expect(tier).toBeUndefined();
    });

    it("should return undefined for empty string", () => {
      const tier = getPricingTier("");
      expect(tier).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------------------
  // getTierRateLimit
  // ---------------------------------------------------------------------------

  describe("getTierRateLimit", () => {
    it("should return rate limit for a known tier", () => {
      const rateLimit = getTierRateLimit("free");
      expect(rateLimit).toHaveProperty("requests");
      expect(rateLimit).toHaveProperty("window");
      expect(typeof rateLimit.requests).toBe("number");
      expect(typeof rateLimit.window).toBe("string");
    });

    it("should return fallback rate limit for unknown tier", () => {
      const rateLimit = getTierRateLimit("nonexistent");
      expect(rateLimit).toEqual({ requests: 100, window: "1 d" });
    });

    it("should return different rate limits for different tiers", () => {
      const freeLimit = getTierRateLimit("free");
      const proLimit = getTierRateLimit("pro");
      // Pro should have equal or more requests than free
      expect(proLimit.requests).toBeGreaterThanOrEqual(freeLimit.requests);
    });
  });

  // ---------------------------------------------------------------------------
  // getTierCredits
  // ---------------------------------------------------------------------------

  describe("getTierCredits", () => {
    it("should return credits for a known tier", () => {
      const credits = getTierCredits("free");
      expect(typeof credits).toBe("number");
      expect(credits).toBeGreaterThanOrEqual(0);
    });

    it("should return 0 for unknown tier", () => {
      const credits = getTierCredits("nonexistent");
      expect(credits).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // getAvailableTiers
  // ---------------------------------------------------------------------------

  describe("getAvailableTiers", () => {
    it("should return an array of available tiers", () => {
      const tiers = getAvailableTiers();
      expect(Array.isArray(tiers)).toBe(true);
      expect(tiers.length).toBeGreaterThan(0);
    });

    it("should only contain tiers marked as available", () => {
      const tiers = getAvailableTiers();
      for (const tier of tiers) {
        expect(tier.isAvailable).toBe(true);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // getTierIds
  // ---------------------------------------------------------------------------

  describe("getTierIds", () => {
    it("should return an array of tier ID strings", () => {
      const ids = getTierIds();
      expect(Array.isArray(ids)).toBe(true);
      expect(ids.length).toBeGreaterThan(0);
      expect(ids).toContain("free");
    });
  });
});

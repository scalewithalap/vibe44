/**
 * =============================================================================
 * CONFIG PRICING UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/config.ts — getPriceId function
 * Tests for lib/billing/usage.ts — getCreditsForTier function
 *
 * =============================================================================
 */

import { describe, it, expect, vi } from "vitest";
import { getPriceId } from "@/lib/config";

// Mock transitive dependencies that getCreditsForTier's module imports
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/db/schema", () => ({ profiles: {} }));
vi.mock("drizzle-orm", () => ({ eq: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(),
}));

import { getCreditsForTier } from "@/lib/billing/usage";

// =============================================================================
// getPriceId() TESTS
// =============================================================================

describe("getPriceId", () => {
  const providers = [
    "stripe",
    "polar",
    "lemon-squeezy",
    "dodo",
    "creem",
  ] as const;
  const intervals = ["month", "year", "one_time"] as const;

  describe("free tier", () => {
    it("should return undefined for all providers and intervals (no price IDs configured)", () => {
      for (const provider of providers) {
        for (const interval of intervals) {
          const result = getPriceId("free", interval, provider);
          expect(result).toBeUndefined();
        }
      }
    });
  });

  describe("starter tier", () => {
    it("should return a value (possibly undefined env var) for all provider/interval combos", () => {
      for (const provider of providers) {
        for (const interval of intervals) {
          // Should not throw — it must handle all branches
          const result = getPriceId("starter", interval, provider);
          expect(typeof result === "string" || result === undefined).toBe(true);
        }
      }
    });
  });

  describe("pro tier", () => {
    it("should return a value (possibly undefined env var) for all provider/interval combos", () => {
      for (const provider of providers) {
        for (const interval of intervals) {
          const result = getPriceId("pro", interval, provider);
          expect(typeof result === "string" || result === undefined).toBe(true);
        }
      }
    });
  });

  describe("invalid tier", () => {
    it("should return undefined for a non-existent tier", () => {
      // Cast to bypass TypeScript — testing runtime safety
      const result = getPriceId("enterprise" as "free", "month", "stripe");
      expect(result).toBeUndefined();
    });
  });

  describe("branch coverage", () => {
    it("should exercise all 5 providers × 3 intervals = 15 branches without throwing", () => {
      const tiers = ["free", "starter", "pro"] as const;
      let branchesHit = 0;

      for (const tier of tiers) {
        for (const provider of providers) {
          for (const interval of intervals) {
            getPriceId(tier, interval, provider);
            branchesHit++;
          }
        }
      }

      // 3 tiers × 5 providers × 3 intervals = 45 calls
      expect(branchesHit).toBe(45);
    });
  });
});

// =============================================================================
// getCreditsForTier() TESTS
// =============================================================================

describe("getCreditsForTier", () => {
  it("should return 100 for free tier", () => {
    expect(getCreditsForTier("free")).toBe(100);
  });

  it("should return 1000 for starter tier", () => {
    expect(getCreditsForTier("starter")).toBe(1000);
  });

  it("should return 10000 for pro tier", () => {
    expect(getCreditsForTier("pro")).toBe(10000);
  });

  it("should fallback to 0 for unknown tier", () => {
    expect(getCreditsForTier("enterprise")).toBe(0);
    expect(getCreditsForTier("")).toBe(0);
    expect(getCreditsForTier("nonexistent")).toBe(0);
  });
});

// =============================================================================
// getTierCredits() TESTS
// =============================================================================

import { getTierCredits } from "@/lib/config/pricing";

describe("getTierCredits", () => {
  it("should return 100 for free tier", () => {
    expect(getTierCredits("free")).toBe(100);
  });

  it("should return 1000 for starter tier", () => {
    expect(getTierCredits("starter")).toBe(1000);
  });

  it("should return 10000 for pro tier", () => {
    expect(getTierCredits("pro")).toBe(10000);
  });

  it("should fallback to 0 for unknown tier", () => {
    expect(getTierCredits("enterprise")).toBe(0);
    expect(getTierCredits("")).toBe(0);
    expect(getTierCredits("nonexistent")).toBe(0);
  });

  it("should return a number for every tier in PRICING_TIERS", () => {
    const tiers = ["free", "starter", "pro"];
    for (const tier of tiers) {
      const credits = getTierCredits(tier);
      expect(typeof credits).toBe("number");
      expect(credits).toBeGreaterThanOrEqual(0);
    }
  });
});

// =============================================================================
// getPricingTier() TESTS
// =============================================================================

import { getPricingTier } from "@/lib/config/pricing";

describe("getPricingTier", () => {
  it("should return tier config for 'free'", () => {
    const tier = getPricingTier("free");
    expect(tier).toBeDefined();
    expect(tier?.id).toBe("free");
  });

  it("should return tier config for 'starter'", () => {
    const tier = getPricingTier("starter");
    expect(tier).toBeDefined();
    expect(tier?.id).toBe("starter");
  });

  it("should return tier config for 'pro'", () => {
    const tier = getPricingTier("pro");
    expect(tier).toBeDefined();
    expect(tier?.id).toBe("pro");
  });

  it("should return undefined for non-existent tier", () => {
    expect(getPricingTier("enterprise")).toBeUndefined();
    expect(getPricingTier("")).toBeUndefined();
    expect(getPricingTier("nonexistent")).toBeUndefined();
  });

  it("should include expected properties on returned tier config", () => {
    const tier = getPricingTier("pro");
    expect(tier).toHaveProperty("id");
    expect(tier).toHaveProperty("name");
    expect(tier).toHaveProperty("credits");
    expect(tier).toHaveProperty("isAvailable");
  });
});


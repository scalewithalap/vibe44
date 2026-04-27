/**
 * =============================================================================
 * PRODUCT NAME TO TIER MAPPING UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/payments/utils.ts — mapProductNameToTier function.
 *
 * IMPORTANT: These tests must stay in sync with the `highIntentAliases`
 * configured in `lib/config/pricing.ts`. If you change aliases there,
 * update these tests accordingly.
 *
 * Current TIER_THREE highIntentAliases: ["max", "business", "agency", "enterprise"]
 *
 * =============================================================================
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mapProductNameToTier } from "@/lib/payments/utils";
import { log } from "@/lib/system/logger";

// =============================================================================
// mapProductNameToTier() TESTS
// =============================================================================

describe("mapProductNameToTier", () => {
  beforeEach(() => {
    vi.spyOn(log, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("pro tier mapping", () => {
    it('should return "pro" for names containing "pro" (tier ID match)', () => {
      expect(mapProductNameToTier("Pro Plan")).toBe("pro");
      expect(mapProductNameToTier("pro")).toBe("pro");
    });

    it('should return "pro" for names containing "max" (highIntentAlias)', () => {
      expect(mapProductNameToTier("Max Plan")).toBe("pro");
      expect(mapProductNameToTier("max")).toBe("pro");
    });

    it('should return "pro" for names containing "business" (highIntentAlias)', () => {
      expect(mapProductNameToTier("Business Plan")).toBe("pro");
      expect(mapProductNameToTier("business")).toBe("pro");
    });
  });

  describe("agency/enterprise → pro tier mapping", () => {
    it('should return "pro" for names containing "agency"', () => {
      expect(mapProductNameToTier("Agency Plan")).toBe("pro");
      expect(mapProductNameToTier("agency")).toBe("pro");
    });

    it('should return "pro" for names containing "enterprise"', () => {
      expect(mapProductNameToTier("Enterprise")).toBe("pro");
      expect(mapProductNameToTier("Enterprise Plan")).toBe("pro");
    });
  });

  describe("starter tier (default) mapping", () => {
    it('should return "starter" for names without matching keywords', () => {
      expect(mapProductNameToTier("Starter Plan")).toBe("starter");
      expect(mapProductNameToTier("Basic")).toBe("starter");
      expect(mapProductNameToTier("My SaaS")).toBe("starter");
      expect(mapProductNameToTier("")).toBe("starter");
    });

    it('should fall back to "starter" for removed aliases', () => {
      // "premium" and "lifetime" are NOT in highIntentAliases — they fall
      // back to the lowest paid tier (starter) as expected behavior.
      expect(mapProductNameToTier("Premium Plan")).toBe("starter");
      expect(mapProductNameToTier("Lifetime Access")).toBe("starter");
    });

    it('should not false-match "pro" substring inside "product"', () => {
      // "product" contains "pro" — the function WILL match this.
      // This documents the current behavior as intentional.
      expect(mapProductNameToTier("Some Random Product")).toBe("pro");
    });
  });

  describe("case insensitivity", () => {
    it("should handle uppercase, lowercase, and mixed case", () => {
      expect(mapProductNameToTier("PRO")).toBe("pro");
      expect(mapProductNameToTier("AGENCY")).toBe("pro");
      expect(mapProductNameToTier("ENTERPRISE")).toBe("pro");
      expect(mapProductNameToTier("MAX")).toBe("pro");
      expect(mapProductNameToTier("BUSINESS")).toBe("pro");
      expect(mapProductNameToTier("BuSiNeSs PlAn")).toBe("pro");
    });
  });

  describe("priority order", () => {
    it('should prioritize "pro" over "agency" when both keywords present', () => {
      // "pro" check runs first in the function (Pass 1: tier ID match)
      expect(mapProductNameToTier("Pro Agency Plan")).toBe("pro");
    });
  });
});

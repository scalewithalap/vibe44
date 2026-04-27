/**
 * =============================================================================
 * PAYMENT UTILITIES UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/payments/utils.ts — mapProductNameToTier function.
 *
 * IMPORTANT: These tests must stay in sync with the `highIntentAliases`
 * configured in `lib/config/pricing.ts`. If you change aliases there,
 * update these tests accordingly.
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

  describe("pro tier mappings", () => {
    it('should map names containing "pro" to pro (tier ID match)', () => {
      expect(mapProductNameToTier("Pro Plan")).toBe("pro");
      expect(mapProductNameToTier("Monthly Pro")).toBe("pro");
      expect(mapProductNameToTier("PRO TIER")).toBe("pro");
    });

    it('should map names containing "max" to pro (highIntentAlias)', () => {
      expect(mapProductNameToTier("Max Plan")).toBe("pro");
      expect(mapProductNameToTier("max")).toBe("pro");
    });

    it('should map names containing "business" to pro (highIntentAlias)', () => {
      expect(mapProductNameToTier("Business Plan")).toBe("pro");
      expect(mapProductNameToTier("business")).toBe("pro");
    });

    it('should map names containing "agency" to pro (highIntentAlias)', () => {
      expect(mapProductNameToTier("Agency Plan")).toBe("pro");
    });

    it('should map names containing "enterprise" to pro (highIntentAlias)', () => {
      expect(mapProductNameToTier("Enterprise")).toBe("pro");
      expect(mapProductNameToTier("Enterprise Plan")).toBe("pro");
    });
  });

  describe("starter tier fallback", () => {
    it("should default to starter for unrecognized names", () => {
      expect(mapProductNameToTier("Basic Plan")).toBe("starter");
      expect(mapProductNameToTier("Starter")).toBe("starter");
      expect(mapProductNameToTier("Monthly Subscription")).toBe("starter");
    });

    it("should default to starter for empty string", () => {
      expect(mapProductNameToTier("")).toBe("starter");
    });

    it("should fall back to starter for removed aliases", () => {
      // "premium" and "lifetime" are NOT in highIntentAliases — they fall
      // back to the lowest paid tier (starter) as expected behavior.
      expect(mapProductNameToTier("Premium Plan")).toBe("starter");
      expect(mapProductNameToTier("Lifetime Access")).toBe("starter");
    });
  });

  describe("case insensitivity", () => {
    it("should match regardless of case", () => {
      expect(mapProductNameToTier("PRO")).toBe("pro");
      expect(mapProductNameToTier("Pro")).toBe("pro");
      expect(mapProductNameToTier("pro")).toBe("pro");
      expect(mapProductNameToTier("AGENCY")).toBe("pro");
      expect(mapProductNameToTier("ENTERPRISE")).toBe("pro");
      expect(mapProductNameToTier("MAX")).toBe("pro");
      expect(mapProductNameToTier("BUSINESS")).toBe("pro");
    });
  });

  describe("fallback observability", () => {
    it("warns when product-name tier resolution is used", () => {
      mapProductNameToTier("Business Plan");

      expect(log.warn).toHaveBeenCalledWith(
        expect.stringContaining("[mapProductNameToTier]"),
      );
    });
  });
});

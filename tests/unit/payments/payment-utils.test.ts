/**
 * =============================================================================
 * PAYMENT UTILITIES UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/payments/utils.ts — mapProductNameToTier function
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
    it('should map names containing "pro" to pro', () => {
      expect(mapProductNameToTier("Pro Plan")).toBe("pro");
      expect(mapProductNameToTier("Monthly Pro")).toBe("pro");
      expect(mapProductNameToTier("PRO TIER")).toBe("pro");
    });

    it('should map names containing "premium" to pro', () => {
      expect(mapProductNameToTier("Premium Plan")).toBe("pro");
      expect(mapProductNameToTier("premium")).toBe("pro");
    });

    it('should map names containing "lifetime" to pro', () => {
      expect(mapProductNameToTier("Lifetime Access")).toBe("pro");
      expect(mapProductNameToTier("lifetime deal")).toBe("pro");
    });

    it('should map names containing "agency" to pro', () => {
      expect(mapProductNameToTier("Agency Plan")).toBe("pro");
    });

    it('should map names containing "enterprise" to pro', () => {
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
  });

  describe("case insensitivity", () => {
    it("should match regardless of case", () => {
      expect(mapProductNameToTier("PRO")).toBe("pro");
      expect(mapProductNameToTier("Pro")).toBe("pro");
      expect(mapProductNameToTier("pro")).toBe("pro");
      expect(mapProductNameToTier("PREMIUM")).toBe("pro");
      expect(mapProductNameToTier("LIFETIME")).toBe("pro");
    });
  });

  describe("fallback observability", () => {
    it("warns when product-name tier resolution is used", () => {
      mapProductNameToTier("Premium Plan");

      expect(log.warn).toHaveBeenCalledWith(
        expect.stringContaining("[mapProductNameToTier]"),
      );
    });
  });
});

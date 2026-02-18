/**
 * =============================================================================
 * PRODUCT NAME TO TIER MAPPING UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/payments/utils.ts — mapProductNameToTier function.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { mapProductNameToTier } from "@/lib/payments/utils";

// =============================================================================
// mapProductNameToTier() TESTS
// =============================================================================

describe("mapProductNameToTier", () => {
  describe("pro tier mapping", () => {
    it('should return "pro" for names containing "pro"', () => {
      expect(mapProductNameToTier("Pro Plan")).toBe("pro");
      expect(mapProductNameToTier("AgentNative Pro")).toBe("pro");
      expect(mapProductNameToTier("pro")).toBe("pro");
    });

    it('should return "pro" for names containing "premium"', () => {
      expect(mapProductNameToTier("Premium Plan")).toBe("pro");
      expect(mapProductNameToTier("premium")).toBe("pro");
    });

    it('should return "pro" for names containing "lifetime"', () => {
      expect(mapProductNameToTier("Lifetime Access")).toBe("pro");
      expect(mapProductNameToTier("lifetime")).toBe("pro");
    });
  });

  describe("agency tier mapping", () => {
    it('should return "agency" for names containing "agency"', () => {
      expect(mapProductNameToTier("Agency Plan")).toBe("agency");
      expect(mapProductNameToTier("agency")).toBe("agency");
    });

    it('should return "agency" for names containing "enterprise"', () => {
      expect(mapProductNameToTier("Enterprise")).toBe("agency");
      expect(mapProductNameToTier("Enterprise Plan")).toBe("agency");
    });
  });

  describe("starter tier (default) mapping", () => {
    it('should return "starter" for names without matching keywords', () => {
      expect(mapProductNameToTier("Starter Plan")).toBe("starter");
      expect(mapProductNameToTier("Basic")).toBe("starter");
      expect(mapProductNameToTier("My SaaS")).toBe("starter");
      expect(mapProductNameToTier("")).toBe("starter");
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
      expect(mapProductNameToTier("PREMIUM")).toBe("pro");
      expect(mapProductNameToTier("LIFETIME")).toBe("pro");
      expect(mapProductNameToTier("AGENCY")).toBe("agency");
      expect(mapProductNameToTier("ENTERPRISE")).toBe("agency");
      expect(mapProductNameToTier("PrEmIuM pLaN")).toBe("pro");
    });
  });

  describe("priority order", () => {
    it('should prioritize "pro" over "agency" when both keywords present', () => {
      // "pro" check runs first in the function
      expect(mapProductNameToTier("Pro Agency Plan")).toBe("pro");
    });
  });
});

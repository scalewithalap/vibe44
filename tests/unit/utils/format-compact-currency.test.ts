/**
 * =============================================================================
 * FORMAT COMPACT CURRENCY UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/utils.ts — formatCompactCurrency.
 * Validates K/M suffixes, edge cases, and boundary values.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { formatCompactCurrency } from "@/lib/utils";

// =============================================================================
// TESTS
// =============================================================================

describe("formatCompactCurrency", () => {
  // ===========================================================================
  // STANDARD FORMATTING
  // ===========================================================================

  describe("standard formatting", () => {
    it("should format 1500 as $1.5K", () => {
      expect(formatCompactCurrency(1500)).toBe("$1.5K");
    });

    it("should format 2500000 as $2.5M", () => {
      expect(formatCompactCurrency(2500000)).toBe("$2.5M");
    });

    it("should format 500 as $500 (below K threshold)", () => {
      expect(formatCompactCurrency(500)).toBe("$500");
    });

    it("should format 1000 as $1.0K (exact K boundary)", () => {
      expect(formatCompactCurrency(1000)).toBe("$1.0K");
    });

    it("should format 1000000 as $1.0M (exact M boundary)", () => {
      expect(formatCompactCurrency(1000000)).toBe("$1.0M");
    });
  });

  // ===========================================================================
  // EDGE CASES
  // ===========================================================================

  describe("edge cases", () => {
    it("should format 0 as $0", () => {
      expect(formatCompactCurrency(0)).toBe("$0");
    });

    it("should format negative values below K threshold", () => {
      expect(formatCompactCurrency(-500)).toBe("-$500");
    });

    it("should format 999 as $999 (just below K threshold)", () => {
      expect(formatCompactCurrency(999)).toBe("$999");
    });

    it("should format 999999 as $1000.0K (just below M threshold)", () => {
      expect(formatCompactCurrency(999999)).toBe("$1000.0K");
    });

    it("should format very large numbers (1 billion)", () => {
      expect(formatCompactCurrency(1000000000)).toBe("$1000.0M");
    });

    it("should format decimal values", () => {
      expect(formatCompactCurrency(1234.56)).toBe("$1.2K");
    });

    it("should format small values with no decimals", () => {
      expect(formatCompactCurrency(42)).toBe("$42");
    });
  });
});

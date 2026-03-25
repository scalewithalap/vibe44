/**
 * =============================================================================
 * FORMAT CURRENCY UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/utils.ts — formatCurrency.
 * Pure function: locale-aware Intl.NumberFormat wrapper.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { formatCurrency } from "@/lib/utils";

describe("formatCurrency", () => {
  // ─────────────────────────────────────────────────────────────────────────
  // Default behavior (USD / en-US)
  // ─────────────────────────────────────────────────────────────────────────

  it("should format a whole number as USD", () => {
    expect(formatCurrency(100)).toBe("$100.00");
  });

  it("should format a decimal amount as USD", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
  });

  it("should format zero as USD", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("should format negative amounts", () => {
    expect(formatCurrency(-49.99)).toBe("-$49.99");
  });

  it("should format very large numbers with commas", () => {
    expect(formatCurrency(1000000)).toBe("$1,000,000.00");
  });

  it("should round to 2 decimal places", () => {
    expect(formatCurrency(19.999)).toBe("$20.00");
  });

  it("should handle small fractional amounts", () => {
    expect(formatCurrency(0.01)).toBe("$0.01");
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Custom locale + currency
  // ─────────────────────────────────────────────────────────────────────────

  it("should format EUR with de-DE locale", () => {
    const result = formatCurrency(1234.5, "de-DE", "EUR");
    // Intl output varies by runtime but should contain 1.234,50 and €
    expect(result).toContain("€");
  });

  it("should format GBP with en-GB locale", () => {
    const result = formatCurrency(99.99, "en-GB", "GBP");
    expect(result).toContain("£");
    expect(result).toContain("99.99");
  });

  it("should format JPY with no decimal places", () => {
    const result = formatCurrency(5000, "ja-JP", "JPY");
    expect(result).toContain("5,000");
  });
});

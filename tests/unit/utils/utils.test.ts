/**
 * =============================================================================
 * UTILITY FUNCTION UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/utils.ts — cn (class merger) and formatCurrency.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { cn, formatCurrency } from "@/lib/utils";

// =============================================================================
// cn() TESTS
// =============================================================================

describe("cn", () => {
  it("should merge multiple class strings", () => {
    expect(cn("p-4", "m-2")).toBe("p-4 m-2");
  });

  it("should resolve Tailwind conflicts (last wins)", () => {
    expect(cn("p-4", "p-8")).toBe("p-8");
  });

  it("should handle conditional classes (false)", () => {
    expect(cn("base", false && "hidden")).toBe("base");
  });

  it("should handle undefined values", () => {
    expect(cn("base", undefined)).toBe("base");
  });

  it("should handle empty input", () => {
    expect(cn()).toBe("");
  });

  it("should handle array input", () => {
    expect(cn(["p-4", "m-2"])).toBe("p-4 m-2");
  });
});

// =============================================================================
// formatCurrency() TESTS
// =============================================================================

describe("formatCurrency", () => {
  it("should format USD by default", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
  });

  it("should format zero as $0.00", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("should format negative values", () => {
    expect(formatCurrency(-99.99)).toBe("-$99.99");
  });

  it("should format EUR with de-DE locale", () => {
    const result = formatCurrency(1234.5, "de-DE", "EUR");
    // Intl output varies by runtime, but must contain the euro symbol
    expect(result).toContain("€");
    expect(result).toContain("1.234,50");
  });

  it("should format GBP with en-GB locale", () => {
    const result = formatCurrency(500, "en-GB", "GBP");
    expect(result).toContain("£");
    expect(result).toContain("500.00");
  });

  it("should handle large numbers", () => {
    const result = formatCurrency(1000000);
    expect(result).toBe("$1,000,000.00");
  });
});

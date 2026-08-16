import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { cn, formatCurrency, getClientIp } from "@/lib/utils";
import type { NextRequest } from "next/server";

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

  it("should format fractional values correctly", () => {
    expect(formatCurrency(0.99)).toBe("$0.99");
    expect(formatCurrency(0.01)).toBe("$0.01");
    expect(formatCurrency(0.1)).toBe("$0.10");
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

  it("should handle whole numbers with no fractional part", () => {
    expect(formatCurrency(100)).toBe("$100.00");
  });
});

// =============================================================================
// getClientIp() TESTS
// =============================================================================

/** Creates a mock NextRequest with specified headers. */
function mockRequest(headers: Record<string, string> = {}): NextRequest {
  const headerMap = new Headers();
  for (const [key, value] of Object.entries(headers)) {
    headerMap.set(key, value);
  }
  return { headers: headerMap } as unknown as NextRequest;
}

describe("getClientIp", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("should ignore proxy IP headers by default", () => {
    const req = mockRequest({
      "x-real-ip": "203.0.113.50",
      "x-forwarded-for": "198.51.100.1, 10.0.0.1",
    });
    expect(getClientIp(req)).toBe("127.0.0.1");
  });

  describe("trusted proxy mode", () => {
    beforeEach(() => {
      vi.stubEnv("TRUST_PROXY_HEADERS", "true");
    });

  it("should prefer x-real-ip when present", () => {
    const req = mockRequest({
      "x-real-ip": "203.0.113.50",
      "x-forwarded-for": "198.51.100.1, 10.0.0.1",
    });
    expect(getClientIp(req)).toBe("203.0.113.50");
  });

  it("should fall back to x-forwarded-for first entry", () => {
    const req = mockRequest({
      "x-forwarded-for": "198.51.100.1, 10.0.0.1",
    });
    expect(getClientIp(req)).toBe("198.51.100.1");
  });

  it("should return fallback when no proxy headers exist", () => {
    const req = mockRequest({});
    expect(getClientIp(req)).toBe("127.0.0.1");
  });

  it("should use custom fallback", () => {
    const req = mockRequest({});
    expect(getClientIp(req, "0.0.0.0")).toBe("0.0.0.0");
  });

  it("should handle IPv6 in x-real-ip", () => {
    const req = mockRequest({ "x-real-ip": "2001:db8::1" });
    expect(getClientIp(req)).toBe("2001:db8::1");
  });

  it("should handle IPv6 loopback", () => {
    const req = mockRequest({ "x-real-ip": "::1" });
    expect(getClientIp(req)).toBe("::1");
  });

  it("should reject spoofed x-real-ip and fall through to x-forwarded-for", () => {
    const req = mockRequest({
      "x-real-ip": "<script>alert(1)</script>",
      "x-forwarded-for": "198.51.100.5",
    });
    expect(getClientIp(req)).toBe("198.51.100.5");
  });

  it("should reject invalid x-forwarded-for and fall back to default", () => {
    const req = mockRequest({
      "x-forwarded-for": "not-an-ip, also-not-an-ip",
    });
    expect(getClientIp(req)).toBe("127.0.0.1");
  });

  it("should trim whitespace from forwarded-for entries", () => {
    const req = mockRequest({
      "x-forwarded-for": "  198.51.100.10  , 10.0.0.1",
    });
    expect(getClientIp(req)).toBe("198.51.100.10");
  });

  it("should reject overly long x-real-ip values", () => {
    const req = mockRequest({ "x-real-ip": "a".repeat(50) });
    expect(getClientIp(req)).toBe("127.0.0.1");
  });
  });
});


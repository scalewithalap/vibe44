/**
 * =============================================================================
 * CLIENT IP EXTRACTION UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/utils.ts — getClientIp security utility.
 * Validates header priority, IP format validation, and spoofing prevention.
 *
 * =============================================================================
 */

import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { getClientIp } from "@/lib/utils";

// Helper to create a mock NextRequest with specified headers
function mockRequest(headers: Record<string, string> = {}): {
  headers: { get: (key: string) => string | null };
} {
  return {
    headers: {
      get: (key: string) => headers[key] ?? null,
    },
  };
}

// =============================================================================
// HEADER PRIORITY TESTS
// =============================================================================

describe("getClientIp", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("should ignore spoofable proxy headers unless proxy trust is explicitly enabled", () => {
    const req = mockRequest({
      "x-real-ip": "10.0.0.1",
      "x-forwarded-for": "203.0.113.50, 70.41.3.18",
    });

    expect(getClientIp(req as any)).toBe("127.0.0.1");
  });

  describe("header priority", () => {
    beforeEach(() => {
      vi.stubEnv("TRUST_PROXY_HEADERS", "true");
    });

    it("should prefer x-real-ip over x-forwarded-for", () => {
      const req = mockRequest({
        "x-real-ip": "10.0.0.1",
        "x-forwarded-for": "192.168.1.1, 10.0.0.2",
      });

      expect(getClientIp(req as any)).toBe("10.0.0.1");
    });

    it("should fall back to x-forwarded-for when x-real-ip is absent", () => {
      const req = mockRequest({
        "x-forwarded-for": "203.0.113.50, 70.41.3.18",
      });

      expect(getClientIp(req as any)).toBe("203.0.113.50");
    });

    it("should use only the first IP from x-forwarded-for", () => {
      const req = mockRequest({
        "x-forwarded-for": "1.2.3.4, 5.6.7.8, 9.10.11.12",
      });

      expect(getClientIp(req as any)).toBe("1.2.3.4");
    });

    it("should return fallback when no headers are present", () => {
      const req = mockRequest();

      expect(getClientIp(req as any)).toBe("127.0.0.1");
    });

    it("should accept a custom fallback value", () => {
      const req = mockRequest();

      expect(getClientIp(req as any, "0.0.0.0")).toBe("0.0.0.0");
    });
  });

  // ===========================================================================
  // IP VALIDATION & SPOOFING PREVENTION
  // ===========================================================================

  describe("spoofing prevention", () => {
    beforeEach(() => {
      vi.stubEnv("TRUST_PROXY_HEADERS", "true");
    });

    it("should reject HTML/script injection in x-real-ip", () => {
      const req = mockRequest({
        "x-real-ip": '<script>alert("xss")</script>',
      });

      expect(getClientIp(req as any)).toBe("127.0.0.1");
    });

    it("should reject empty string IP", () => {
      const req = mockRequest({ "x-real-ip": "" });

      expect(getClientIp(req as any)).toBe("127.0.0.1");
    });

    it("should reject excessively long values", () => {
      const req = mockRequest({ "x-real-ip": "a".repeat(100) });

      expect(getClientIp(req as any)).toBe("127.0.0.1");
    });

    it("should reject SQL injection payloads", () => {
      const req = mockRequest({
        "x-real-ip": "1.2.3.4' OR '1'='1",
      });

      expect(getClientIp(req as any)).toBe("127.0.0.1");
    });

    it("should skip invalid x-real-ip and fall back to valid x-forwarded-for", () => {
      const req = mockRequest({
        "x-real-ip": "not-an-ip",
        "x-forwarded-for": "10.0.0.5",
      });

      expect(getClientIp(req as any)).toBe("10.0.0.5");
    });
  });

  // ===========================================================================
  // IPv6 SUPPORT
  // ===========================================================================

  describe("IPv6 support", () => {
    beforeEach(() => {
      vi.stubEnv("TRUST_PROXY_HEADERS", "true");
    });

    it("should accept loopback IPv6 ::1", () => {
      const req = mockRequest({ "x-real-ip": "::1" });

      expect(getClientIp(req as any)).toBe("::1");
    });

    it("should accept full IPv6 addresses", () => {
      const req = mockRequest({
        "x-real-ip": "2001:db8::1",
      });

      expect(getClientIp(req as any)).toBe("2001:db8::1");
    });
  });

  // ===========================================================================
  // WHITESPACE HANDLING
  // ===========================================================================

  describe("whitespace handling", () => {
    beforeEach(() => {
      vi.stubEnv("TRUST_PROXY_HEADERS", "true");
    });

    it("should trim whitespace from x-real-ip", () => {
      const req = mockRequest({ "x-real-ip": "  10.0.0.1  " });

      expect(getClientIp(req as any)).toBe("10.0.0.1");
    });

    it("should trim whitespace from x-forwarded-for entries", () => {
      const req = mockRequest({
        "x-forwarded-for": "  192.168.1.1 , 10.0.0.1",
      });

      expect(getClientIp(req as any)).toBe("192.168.1.1");
    });
  });
});

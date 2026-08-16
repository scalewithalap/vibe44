/**
 * =============================================================================
 * SSRF PROTECTION UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/security/ssrf.ts — isAllowedUrl and sanitizeUrl functions
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { isAllowedUrl, sanitizeUrl } from "@/lib/security/ssrf";

// =============================================================================
// isAllowedUrl() TESTS
// =============================================================================

describe("isAllowedUrl", () => {
  describe("valid external URLs", () => {
    it("should allow HTTPS URLs", () => {
      expect(isAllowedUrl("https://example.com")).toBe(true);
      expect(isAllowedUrl("https://api.stripe.com/v1/charges")).toBe(true);
    });

    it("should allow HTTP URLs", () => {
      expect(isAllowedUrl("http://example.com")).toBe(true);
    });

    it("should allow URLs with ports", () => {
      expect(isAllowedUrl("https://example.com:8080/path")).toBe(true);
    });

    it("should allow URLs with query strings and fragments", () => {
      expect(isAllowedUrl("https://example.com/path?q=1&r=2#section")).toBe(
        true,
      );
    });
  });

  describe("blocked schemes", () => {
    it("should block file:// URLs", () => {
      expect(isAllowedUrl("file:///etc/passwd")).toBe(false);
    });

    it("should block ftp:// URLs", () => {
      expect(isAllowedUrl("ftp://ftp.example.com/file.txt")).toBe(false);
    });

    it("should block javascript: URLs", () => {
      expect(isAllowedUrl("javascript:alert(1)")).toBe(false);
    });

    it("should block data: URLs", () => {
      expect(isAllowedUrl("data:text/html,<h1>test</h1>")).toBe(false);
    });
  });

  describe("blocked internal hostnames", () => {
    it("should block localhost", () => {
      expect(isAllowedUrl("http://localhost")).toBe(false);
      expect(isAllowedUrl("http://localhost:3000")).toBe(false);
    });

    it("should block 0.0.0.0", () => {
      expect(isAllowedUrl("http://0.0.0.0")).toBe(false);
    });

    it("should block cloud metadata endpoints", () => {
      expect(isAllowedUrl("http://metadata.google.internal")).toBe(false);
      expect(isAllowedUrl("http://metadata.internal")).toBe(false);
      expect(isAllowedUrl("http://instance-data")).toBe(false);
    });
  });

  describe("blocked private IPv4 ranges", () => {
    it("should block Class A private (10.x.x.x)", () => {
      expect(isAllowedUrl("http://10.0.0.1")).toBe(false);
      expect(isAllowedUrl("http://10.255.255.255")).toBe(false);
    });

    it("should block Class B private (172.16-31.x.x)", () => {
      expect(isAllowedUrl("http://172.16.0.1")).toBe(false);
      expect(isAllowedUrl("http://172.31.255.255")).toBe(false);
    });

    it("should block Class C private (192.168.x.x)", () => {
      expect(isAllowedUrl("http://192.168.0.1")).toBe(false);
      expect(isAllowedUrl("http://192.168.1.100")).toBe(false);
    });

    it("should block loopback (127.x.x.x)", () => {
      expect(isAllowedUrl("http://127.0.0.1")).toBe(false);
      expect(isAllowedUrl("http://127.255.255.255")).toBe(false);
    });

    it("should block link-local / AWS metadata (169.254.x.x)", () => {
      expect(isAllowedUrl("http://169.254.169.254")).toBe(false);
    });

    it("should block carrier-grade NAT (100.64.x.x)", () => {
      expect(isAllowedUrl("http://100.64.0.1")).toBe(false);
    });
  });

  describe("blocked IP obfuscation techniques", () => {
    it("should block numeric IP representations", () => {
      expect(isAllowedUrl("http://2130706433")).toBe(false); // 127.0.0.1 as decimal
    });

    it("should block hex IP representations", () => {
      expect(isAllowedUrl("http://0x7f000001")).toBe(false);
    });

    it("should block octal IP representations", () => {
      expect(isAllowedUrl("http://0177.0.0.1")).toBe(false);
    });
  });

  describe("invalid URLs", () => {
    it("should block empty strings", () => {
      expect(isAllowedUrl("")).toBe(false);
    });

    it("should block malformed URLs", () => {
      expect(isAllowedUrl("not-a-url")).toBe(false);
      expect(isAllowedUrl("://missing-scheme")).toBe(false);
    });
  });
});

// =============================================================================
// sanitizeUrl() TESTS
// =============================================================================

describe("sanitizeUrl", () => {
  it("should return normalized URL for valid external URLs", () => {
    const result = sanitizeUrl("https://example.com/path");
    expect(result).toBe("https://example.com/path");
  });

  it("should trim whitespace before validating", () => {
    const result = sanitizeUrl("  https://example.com  ");
    expect(result).toBe("https://example.com/");
  });

  it("should return null for empty strings", () => {
    expect(sanitizeUrl("")).toBeNull();
    expect(sanitizeUrl("   ")).toBeNull();
  });

  it("should return null for blocked URLs", () => {
    expect(sanitizeUrl("http://localhost:3000")).toBeNull();
    expect(sanitizeUrl("http://192.168.1.1")).toBeNull();
    expect(sanitizeUrl("file:///etc/passwd")).toBeNull();
  });

  it("should return null for malformed URLs", () => {
    expect(sanitizeUrl("not-a-url")).toBeNull();
  });

  it("should normalize URLs through URL constructor", () => {
    const result = sanitizeUrl("https://EXAMPLE.COM/PATH");
    expect(result).toBe("https://example.com/PATH");
  });
});

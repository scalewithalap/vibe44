import { describe, it, expect } from "vitest";
import { isAllowedUrl, sanitizeUrl } from "@/lib/security/ssrf";

describe("isAllowedUrl", () => {
  // -----------------------------------------------------------------------
  // Valid URLs (should pass)
  // -----------------------------------------------------------------------
  it.each([
    "https://example.com",
    "https://api.stripe.com/v1/charges",
    "http://cdn.example.com/image.png",
    "https://plausible.io/js/script.js",
    "https://sub.domain.example.co.uk/path?q=1",
  ])("allows valid public URL: %s", (url) => {
    expect(isAllowedUrl(url)).toBe(true);
  });

  // -----------------------------------------------------------------------
  // Blocked: Private IPv4 ranges (RFC 1918)
  // -----------------------------------------------------------------------
  it.each([
    "http://10.0.0.1/admin",
    "http://172.16.0.1/secret",
    "http://172.31.255.255/metadata",
    "http://192.168.1.1/router",
    "http://192.168.0.100:8080/api",
  ])("blocks private IPv4: %s", (url) => {
    expect(isAllowedUrl(url)).toBe(false);
  });

  // -----------------------------------------------------------------------
  // Blocked: Loopback
  // -----------------------------------------------------------------------
  it.each([
    "http://127.0.0.1",
    "http://127.0.0.1:3000/api",
    "http://localhost/admin",
    "http://localhost:8080",
    "http://0.0.0.0",
  ])("blocks loopback/localhost: %s", (url) => {
    expect(isAllowedUrl(url)).toBe(false);
  });

  // -----------------------------------------------------------------------
  // Blocked: Cloud metadata endpoints
  // -----------------------------------------------------------------------
  it.each([
    "http://169.254.169.254/latest/meta-data/",
    "http://169.254.169.254/computeMetadata/v1/",
    "http://metadata.google.internal/computeMetadata/v1/",
  ])("blocks cloud metadata: %s", (url) => {
    expect(isAllowedUrl(url)).toBe(false);
  });

  // -----------------------------------------------------------------------
  // Blocked: Non-HTTP(S) schemes
  // -----------------------------------------------------------------------
  it.each([
    "file:///etc/passwd",
    "ftp://internal.server/data",
    "data:text/html,<script>alert(1)</script>",
    "javascript:alert(1)",
    "gopher://internal:70/1",
  ])("blocks non-HTTP(S) scheme: %s", (url) => {
    expect(isAllowedUrl(url)).toBe(false);
  });

  // -----------------------------------------------------------------------
  // Blocked: Numeric IP obfuscation
  // -----------------------------------------------------------------------
  it.each([
    "http://2130706433", // 127.0.0.1 as decimal
    "http://0x7f000001", // 127.0.0.1 as hex
  ])("blocks numeric IP obfuscation: %s", (url) => {
    expect(isAllowedUrl(url)).toBe(false);
  });

  // -----------------------------------------------------------------------
  // Edge cases
  // -----------------------------------------------------------------------
  it("blocks empty string", () => {
    expect(isAllowedUrl("")).toBe(false);
  });

  it("blocks malformed URLs", () => {
    expect(isAllowedUrl("not-a-url")).toBe(false);
    expect(isAllowedUrl("://missing-scheme")).toBe(false);
  });
});

describe("sanitizeUrl", () => {
  it("returns normalized URL for valid input", () => {
    const result = sanitizeUrl("  https://example.com/path  ");
    expect(result).toBe("https://example.com/path");
  });

  it("returns null for blocked URLs", () => {
    expect(sanitizeUrl("http://127.0.0.1")).toBeNull();
    expect(sanitizeUrl("file:///etc/passwd")).toBeNull();
  });

  it("returns null for empty input", () => {
    expect(sanitizeUrl("")).toBeNull();
    expect(sanitizeUrl("   ")).toBeNull();
  });
});

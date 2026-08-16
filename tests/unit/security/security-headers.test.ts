/**
 * =============================================================================
 * SECURITY HEADERS — Unit Tests
 * =============================================================================
 *
 * Verifies all required security headers are configured in next.config.ts.
 * OWASP A02:2025 — Security Misconfiguration
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import nextConfig from "@/next.config";

// =============================================================================
// EXPECTED HEADERS
// =============================================================================

const REQUIRED_HEADERS = [
  {
    key: "X-Frame-Options",
    value: "DENY",
    purpose: "Prevent clickjacking",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
    purpose: "Prevent MIME sniffing",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
    purpose: "Control referrer leakage",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
    purpose: "Legacy XSS protection",
  },
  {
    key: "Strict-Transport-Security",
    expectedSubstring: "max-age=",
    purpose: "Enforce HTTPS (HSTS)",
  },
  {
    key: "Permissions-Policy",
    expectedSubstring: "camera=()",
    purpose: "Disable unnecessary browser features",
  },
] as const;

// =============================================================================
// TESTS
// =============================================================================

describe("Security Headers (A02:2025)", () => {
  it("next.config.ts exports a headers function", async () => {
    expect(typeof nextConfig.headers).toBe("function");
  });

  it("configures headers for all paths (/:path*)", async () => {
    if (typeof nextConfig.headers !== "function") {
      throw new Error("headers() not defined in next.config.ts");
    }
    const headers = await nextConfig.headers();
    const globalRule = headers.find(
      (h: { source: string }) =>
        h.source === "/:path*" || h.source.includes(":path"),
    );
    expect(globalRule).toBeDefined();
  });

  for (const header of REQUIRED_HEADERS) {
    it(`includes ${header.key} (${header.purpose})`, async () => {
      if (typeof nextConfig.headers !== "function") {
        throw new Error("headers() not defined in next.config.ts");
      }
      const headers = await nextConfig.headers();
      const allHeaders = headers.flatMap(
        (h: { headers: { key: string; value: string }[] }) => h.headers,
      );
      const found = allHeaders.find(
        (h: { key: string }) =>
          h.key.toLowerCase() === header.key.toLowerCase(),
      );

      expect(found).toBeDefined();

      if ("value" in header) {
        expect(found?.value).toBe(header.value);
      }
      if ("expectedSubstring" in header && header.expectedSubstring) {
        expect(found?.value).toContain(header.expectedSubstring);
      }
    });
  }

  it("HSTS max-age is at least 1 year (31536000s)", async () => {
    if (typeof nextConfig.headers !== "function") {
      throw new Error("headers() not defined in next.config.ts");
    }
    const headers = await nextConfig.headers();
    const allHeaders = headers.flatMap(
      (h: { headers: { key: string; value: string }[] }) => h.headers,
    );
    const hsts = allHeaders.find(
      (h: { key: string }) =>
        h.key.toLowerCase() === "strict-transport-security",
    );
    expect(hsts).toBeDefined();

    const maxAgeMatch = hsts?.value.match(/max-age=(\d+)/);
    expect(maxAgeMatch).toBeDefined();
    const maxAge = parseInt(maxAgeMatch![1], 10);
    expect(maxAge).toBeGreaterThanOrEqual(31536000);
  });

  it("HSTS includes includeSubDomains", async () => {
    if (typeof nextConfig.headers !== "function") {
      throw new Error("headers() not defined in next.config.ts");
    }
    const headers = await nextConfig.headers();
    const allHeaders = headers.flatMap(
      (h: { headers: { key: string; value: string }[] }) => h.headers,
    );
    const hsts = allHeaders.find(
      (h: { key: string }) =>
        h.key.toLowerCase() === "strict-transport-security",
    );
    expect(hsts?.value).toContain("includeSubDomains");
  });

  it("CSP is NOT in static headers (set dynamically in proxy.ts)", async () => {
    if (typeof nextConfig.headers !== "function") {
      throw new Error("headers() not defined in next.config.ts");
    }
    const headers = await nextConfig.headers();
    const allHeaders = headers.flatMap(
      (h: { headers: { key: string; value: string }[] }) => h.headers,
    );
    const csp = allHeaders.find(
      (h: { key: string }) => h.key.toLowerCase() === "content-security-policy",
    );
    // CSP should be set dynamically in proxy.ts with per-request nonce,
    // NOT as a static header in next.config.ts
    expect(csp).toBeUndefined();
  });
});

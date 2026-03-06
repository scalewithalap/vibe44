/**
 * =============================================================================
 * MIDDLEWARE CSRF EXPIRY UNIT TESTS
 * =============================================================================
 *
 * Tests for the inline CSRF token expiry enforcement in proxy.ts.
 * This validates the timestamp parsing logic that rejects:
 * - Expired tokens (>1hr old)
 * - Future timestamps (>60s clock skew)
 * - Non-numeric timestamps
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";

// =============================================================================
// HELPERS — mirrors the inline logic from proxy.ts
// =============================================================================

/**
 * Extracted CSRF expiry check from proxy.ts for unit testing.
 * Returns true if the token timestamp is valid, false if expired/invalid.
 */
function isCSRFTokenTimestampValid(csrfToken: string): boolean {
  const csrfTimestamp = parseInt(csrfToken.split(".")[0], 10);
  const now = Math.floor(Date.now() / 1000);

  if (
    isNaN(csrfTimestamp) ||
    csrfTimestamp > now + 60 ||
    now - csrfTimestamp > 3600
  ) {
    return false;
  }

  return true;
}

// =============================================================================
// TESTS
// =============================================================================

describe("Middleware CSRF token expiry enforcement", () => {
  it("should accept a token with a recent timestamp", () => {
    const now = Math.floor(Date.now() / 1000);
    const token = `${now}.abc123.signature456`;
    expect(isCSRFTokenTimestampValid(token)).toBe(true);
  });

  it("should accept a token issued 30 minutes ago", () => {
    const thirtyMinAgo = Math.floor(Date.now() / 1000) - 1800;
    const token = `${thirtyMinAgo}.nonce.sig`;
    expect(isCSRFTokenTimestampValid(token)).toBe(true);
  });

  it("should accept a token at exactly 1 hour (boundary)", () => {
    const exactlyOneHour = Math.floor(Date.now() / 1000) - 3600;
    const token = `${exactlyOneHour}.nonce.sig`;
    expect(isCSRFTokenTimestampValid(token)).toBe(true);
  });

  it("should reject a token older than 1 hour", () => {
    const overOneHour = Math.floor(Date.now() / 1000) - 3601;
    const token = `${overOneHour}.nonce.sig`;
    expect(isCSRFTokenTimestampValid(token)).toBe(false);
  });

  it("should reject a token from 2 hours ago", () => {
    const twoHoursAgo = Math.floor(Date.now() / 1000) - 7200;
    const token = `${twoHoursAgo}.nonce.sig`;
    expect(isCSRFTokenTimestampValid(token)).toBe(false);
  });

  it("should accept a token up to 60s in the future (clock skew)", () => {
    const sixtySecFuture = Math.floor(Date.now() / 1000) + 60;
    const token = `${sixtySecFuture}.nonce.sig`;
    expect(isCSRFTokenTimestampValid(token)).toBe(true);
  });

  it("should reject a token >60s in the future", () => {
    const farFuture = Math.floor(Date.now() / 1000) + 61;
    const token = `${farFuture}.nonce.sig`;
    expect(isCSRFTokenTimestampValid(token)).toBe(false);
  });

  it("should reject a token with non-numeric timestamp", () => {
    expect(isCSRFTokenTimestampValid("notanumber.nonce.sig")).toBe(false);
  });

  it("should reject an empty string", () => {
    expect(isCSRFTokenTimestampValid("")).toBe(false);
  });

  it("should reject a token without dots (single segment = NaN)", () => {
    expect(isCSRFTokenTimestampValid("justgarbage")).toBe(false);
  });
});

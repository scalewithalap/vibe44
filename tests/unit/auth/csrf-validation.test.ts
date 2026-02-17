/**
 * =============================================================================
 * CSRF TOKEN VALIDATION UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/auth/csrf.ts — validateCSRFToken.
 * Extends the existing csrf.test.ts with validation-specific tests.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

const mockSet = vi.fn();
const mockGet = vi.fn();
const mockCookieStore = { set: mockSet, get: mockGet };

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => mockCookieStore),
}));

// Use real crypto for validation tests (no mocking needed)
import { generateCSRFToken, validateCSRFToken } from "@/lib/auth/csrf";

// =============================================================================
// TESTS
// =============================================================================

const TEST_SECRET = "test-csrf-secret-key-for-unit-tests";

describe("validateCSRFToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("CSRF_SECRET", TEST_SECRET);
    vi.stubEnv("NODE_ENV", "test");
  });

  it("should return true for a valid token", async () => {
    const userId = "user-valid-123";
    const token = await generateCSRFToken(userId);

    const result = await validateCSRFToken(token, userId);
    expect(result).toBe(true);
  });

  it("should return false for a different userId (signature mismatch)", async () => {
    const token = await generateCSRFToken("user-aaa");

    const result = await validateCSRFToken(token, "user-bbb");
    expect(result).toBe(false);
  });

  it("should return false for an expired token", async () => {
    // Generate a token, then simulate time passing beyond TTL (1 hour)
    const userId = "user-expired";
    const token = await generateCSRFToken(userId);

    // Extract parts and rebuild with old timestamp
    const parts = token.split(".");
    const oldTimestamp = Math.floor(Date.now() / 1000) - 3601; // 1 hour + 1 second ago
    const expiredToken = `${oldTimestamp}.${parts[1]}.${parts[2]}`;

    const result = await validateCSRFToken(expiredToken, userId);
    expect(result).toBe(false);
  });

  it("should return false for malformed token (wrong part count)", async () => {
    expect(await validateCSRFToken("onlyone", "user-123")).toBe(false);
    expect(await validateCSRFToken("two.parts", "user-123")).toBe(false);
    expect(await validateCSRFToken("a.b.c.d", "user-123")).toBe(false);
  });

  it("should return false for empty inputs", async () => {
    expect(await validateCSRFToken("", "user-123")).toBe(false);
    expect(await validateCSRFToken("valid.token.here", "")).toBe(false);
    expect(await validateCSRFToken("", "")).toBe(false);
  });

  it("should return false for a tampered signature", async () => {
    const userId = "user-tampered";
    const token = await generateCSRFToken(userId);

    // Flip one character in the signature
    const parts = token.split(".");
    const tamperedSig =
      parts[2][0] === "a" ? "b" + parts[2].slice(1) : "a" + parts[2].slice(1);
    const tamperedToken = `${parts[0]}.${parts[1]}.${tamperedSig}`;

    const result = await validateCSRFToken(tamperedToken, userId);
    expect(result).toBe(false);
  });
});

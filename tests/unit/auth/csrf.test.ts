/**
 * =============================================================================
 * CSRF TOKEN GENERATION UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/auth/csrf.ts — generateCSRFToken.
 * Mocks: next/headers (cookies), crypto (randomBytes).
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

// Deterministic nonce for snapshot testing
vi.mock("crypto", async () => {
  const actual = await vi.importActual<typeof import("crypto")>("crypto");
  return {
    ...actual,
    randomBytes: vi.fn(() =>
      Buffer.from("a1b2c3d4e5f6a7b8a1b2c3d4e5f6a7b8", "hex"),
    ),
  };
});

import { generateCSRFToken } from "@/lib/auth/csrf";

// =============================================================================
// TESTS
// =============================================================================

describe("generateCSRFToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("CSRF_SECRET", "test-csrf-secret-key-for-unit-tests");
    vi.stubEnv("NODE_ENV", "test");
  });

  it("should return a token with timestamp.nonce.signature format", async () => {
    const token = await generateCSRFToken("user-123");
    const parts = token.split(".");
    expect(parts).toHaveLength(3);

    // First part should be a Unix timestamp (number)
    const timestamp = parseInt(parts[0], 10);
    expect(timestamp).toBeGreaterThan(0);
    expect(timestamp).toBeLessThanOrEqual(Math.floor(Date.now() / 1000));

    // Second part should be the hex nonce
    expect(parts[1]).toMatch(/^[a-f0-9]+$/);

    // Third part should be an HMAC hex signature
    expect(parts[2]).toMatch(/^[a-f0-9]{64}$/);
  });

  it("should set an HTTP-only cookie with correct security options", async () => {
    await generateCSRFToken("user-456");

    expect(mockSet).toHaveBeenCalledOnce();
    const [cookieName, , options] = mockSet.mock.calls[0];

    expect(cookieName).toBe("__csrf_token");
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe("strict");
    expect(options.maxAge).toBe(3600);
    expect(options.path).toBe("/");
  });

  it("should produce different signatures for different userIds", async () => {
    const tokenA = await generateCSRFToken("user-aaa");
    const tokenB = await generateCSRFToken("user-bbb");

    const sigA = tokenA.split(".")[2];
    const sigB = tokenB.split(".")[2];

    expect(sigA).not.toBe(sigB);
  });

  it("should store the same token value in the cookie", async () => {
    const token = await generateCSRFToken("user-789");

    const [, storedValue] = mockSet.mock.calls[0];
    expect(storedValue).toBe(token);
  });
});

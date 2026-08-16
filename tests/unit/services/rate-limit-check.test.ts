/**
 * =============================================================================
 * RATE LIMIT CHECK UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/ratelimit/with-rate-limit.ts — checkRateLimit function.
 *
 * Mocks:
 * - @/lib/ratelimit (isRateLimitingEnabled, rateLimit)
 * - @/lib/auth/server (createClient → getUser for identifier extraction)
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

// =============================================================================
// MOCKS
// =============================================================================

vi.mock("@/lib/ratelimit", () => ({
  isRateLimitingEnabled: vi.fn(),
  rateLimit: vi.fn(),
  createRateLimitResponse: vi.fn(),
  getRateLimitHeaders: vi.fn(() => ({})),
}));

vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn(),
}));

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { isRateLimitingEnabled, rateLimit } from "@/lib/ratelimit";
import { createClient } from "@/lib/auth/server";

// =============================================================================
// HELPERS
// =============================================================================

function makeRequest(ip = "127.0.0.1"): NextRequest {
  return new NextRequest("https://example.com/api/test", {
    headers: { "x-forwarded-for": ip },
  });
}

// =============================================================================
// TESTS
// =============================================================================

describe("checkRateLimit", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("TRUST_PROXY_HEADERS", "true");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("should return success passthrough when rate limiting is disabled", async () => {
    vi.mocked(isRateLimitingEnabled).mockReturnValue(false);

    const result = await checkRateLimit(makeRequest());

    expect(result).toEqual({
      success: true,
      limit: 0,
      remaining: 0,
      reset: 0,
    });
    expect(rateLimit).not.toHaveBeenCalled();
  });

  it("should delegate to rateLimit when enabled (unauthenticated user)", async () => {
    vi.mocked(isRateLimitingEnabled).mockReturnValue(true);
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: null,
        }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);
    vi.mocked(rateLimit).mockResolvedValue({
      success: true,
      limit: 100,
      remaining: 99,
      reset: Date.now() + 60000,
    });

    const result = await checkRateLimit(makeRequest("192.168.1.1"), "free");

    expect(rateLimit).toHaveBeenCalledWith("ip:192.168.1.1", "free");
    expect(result.success).toBe(true);
  });

  it("should delegate to rateLimit when enabled (authenticated user)", async () => {
    vi.mocked(isRateLimitingEnabled).mockReturnValue(true);
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "user-123" } },
          error: null,
        }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);
    vi.mocked(rateLimit).mockResolvedValue({
      success: true,
      limit: 1000,
      remaining: 999,
      reset: Date.now() + 60000,
    });

    const result = await checkRateLimit(makeRequest(), "pro");

    expect(rateLimit).toHaveBeenCalledWith("user:user-123", "pro");
    expect(result.success).toBe(true);
  });

  it("should use default 'free' tier when no tier specified", async () => {
    vi.mocked(isRateLimitingEnabled).mockReturnValue(true);
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: null,
        }),
      },
    } as unknown as Awaited<ReturnType<typeof createClient>>);
    vi.mocked(rateLimit).mockResolvedValue({
      success: false,
      limit: 100,
      remaining: 0,
      reset: Date.now() + 60000,
      retryAfter: 30,
    });

    const result = await checkRateLimit(makeRequest("10.0.0.1"));

    expect(rateLimit).toHaveBeenCalledWith("ip:10.0.0.1", "free");
    expect(result.success).toBe(false);
  });

  it("should fall back to IP when auth throws", async () => {
    vi.mocked(isRateLimitingEnabled).mockReturnValue(true);
    vi.mocked(createClient).mockRejectedValue(new Error("Auth unavailable"));
    vi.mocked(rateLimit).mockResolvedValue({
      success: true,
      limit: 100,
      remaining: 99,
      reset: Date.now() + 60000,
    });

    const result = await checkRateLimit(makeRequest("8.8.8.8"), "starter");

    expect(rateLimit).toHaveBeenCalledWith("ip:8.8.8.8", "starter");
    expect(result.success).toBe(true);
  });
});

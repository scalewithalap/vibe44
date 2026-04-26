/**
 * =============================================================================
 * RATE LIMITER UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/ratelimit/index.ts — isIPBanned & rateLimit.
 * Uses vi.mock with factory functions for @upstash/redis and @upstash/ratelimit.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

const mockRedisGet = vi.fn();
const mockRedisSetex = vi.fn();

vi.mock("@upstash/redis", () => {
  return {
    Redis: class MockRedis {
      get = mockRedisGet;
      setex = mockRedisSetex;
    },
  };
});

const mockLimit = vi.fn();

vi.mock("@upstash/ratelimit", () => {
  return {
    Ratelimit: class MockRatelimit {
      limit = mockLimit;
      // Ratelimit constructor expects config; static methods stub
      static slidingWindow() {
        return {};
      }
      static fixedWindow() {
        return {};
      }
    },
  };
});

import { isIPBanned, rateLimit, isRateLimitingEnabled } from "@/lib/ratelimit";

// =============================================================================
// TESTS — isIPBanned
// =============================================================================

describe("isIPBanned", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake-redis.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "fake-token");
    vi.stubEnv("NODE_ENV", "production");
  });

  it('should return true when IP is banned (redis returns "1")', async () => {
    mockRedisGet.mockResolvedValueOnce("1");

    const result = await isIPBanned("1.2.3.4");
    expect(result).toBe(true);
    expect(mockRedisGet).toHaveBeenCalledWith("ratelimit:banned:1.2.3.4");
  });

  it("should return false when IP is not banned (redis returns null)", async () => {
    mockRedisGet.mockResolvedValueOnce(null);

    const result = await isIPBanned("5.6.7.8");
    expect(result).toBe(false);
  });

  it("should fail open (return false) when Redis throws", async () => {
    mockRedisGet.mockRejectedValueOnce(new Error("Redis connection failed"));

    const result = await isIPBanned("9.10.11.12");
    expect(result).toBe(false);
  });

  it("should return false when rate limiting is disabled (dev mode)", async () => {
    vi.stubEnv("NODE_ENV", "development");

    const result = await isIPBanned("1.2.3.4");
    expect(result).toBe(false);
    // Should not even call Redis
    expect(mockRedisGet).not.toHaveBeenCalled();
  });
});

// =============================================================================
// TESTS — rateLimit
// =============================================================================

describe("rateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake-redis.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "fake-token");
    vi.stubEnv("NODE_ENV", "production");
  });

  it("should return success when under the limit", async () => {
    const now = Date.now();
    mockLimit.mockResolvedValueOnce({
      success: true,
      limit: 100,
      remaining: 99,
      reset: now + 60000,
    });

    const result = await rateLimit("user-123", "free");

    expect(result.success).toBe(true);
    expect(result.limit).toBe(100);
    expect(result.remaining).toBe(99);
    expect(result.retryAfter).toBeUndefined();
  });

  it("should return failure with retryAfter when limit exceeded", async () => {
    const resetTime = Date.now() + 30000; // 30s from now
    mockLimit.mockResolvedValueOnce({
      success: false,
      limit: 100,
      remaining: 0,
      reset: resetTime,
    });

    const result = await rateLimit("user-456", "free");

    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfter).toBeGreaterThan(0);
    expect(result.retryAfter).toBeLessThanOrEqual(30);
  });

  it("should use the correct tier when specified", async () => {
    mockLimit.mockResolvedValueOnce({
      success: true,
      limit: 300,
      remaining: 299,
      reset: Date.now() + 60000,
    });

    const result = await rateLimit("user-789", "pro");

    expect(result.success).toBe(true);
    expect(mockLimit).toHaveBeenCalledWith("user-789");
  });
});

// =============================================================================
// TESTS — isRateLimitingEnabled
// =============================================================================

describe("isRateLimitingEnabled", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return false in development mode", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake.url");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "fake-token");

    expect(isRateLimitingEnabled()).toBe(false);
  });

  it("should stay enabled in production when Redis credentials are missing so edge limiting fails closed", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    expect(isRateLimitingEnabled()).toBe(true);
  });

  it("should return true when in production with valid credentials", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake.url");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "fake-token");

    expect(isRateLimitingEnabled()).toBe(true);
  });
});

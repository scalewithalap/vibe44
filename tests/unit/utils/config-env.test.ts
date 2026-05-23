/**
 * =============================================================================
 * CONFIG ENVIRONMENT HELPERS UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/config.ts — isDevMode, shouldEnforceRateLimit, shouldEnableCache.
 * Validates behavior across development, production, and test environments.
 *
 * =============================================================================
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// =============================================================================
// TESTS
// =============================================================================

describe("config environment helpers", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // ===========================================================================
  // isDevMode()
  // ===========================================================================

  describe("isDevMode", () => {
    it("should return true when NODE_ENV is development", async () => {
      vi.stubEnv("NODE_ENV", "development");
      const { isDevMode } = await import("@/lib/config");
      expect(isDevMode()).toBe(true);
    });

    it("should return false when NODE_ENV is production", async () => {
      vi.stubEnv("NODE_ENV", "production");
      const { isDevMode } = await import("@/lib/config");
      expect(isDevMode()).toBe(false);
    });

    it("should return false when NODE_ENV is test", async () => {
      vi.stubEnv("NODE_ENV", "test");
      const { isDevMode } = await import("@/lib/config");
      expect(isDevMode()).toBe(false);
    });
  });

  // ===========================================================================
  // shouldEnforceRateLimit()
  // ===========================================================================

  describe("shouldEnforceRateLimit", () => {
    it("should return false in development mode", async () => {
      vi.stubEnv("NODE_ENV", "development");
      const { shouldEnforceRateLimit } = await import("@/lib/config");
      expect(shouldEnforceRateLimit()).toBe(false);
    });

    it("should return false in production without Redis credentials", async () => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
      vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
      const { shouldEnforceRateLimit } = await import("@/lib/config");
      expect(shouldEnforceRateLimit()).toBe(false);
    });

    it("should return true in production with Redis credentials", async () => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
      vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token123");
      const { shouldEnforceRateLimit } = await import("@/lib/config");
      expect(shouldEnforceRateLimit()).toBe(true);
    });

    it("should return false in production with partial Redis credentials", async () => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
      vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
      const { shouldEnforceRateLimit } = await import("@/lib/config");
      expect(shouldEnforceRateLimit()).toBe(false);
    });
  });

  // ===========================================================================
  // isRateLimitConfigured()
  // ===========================================================================

  describe("isRateLimitConfigured", () => {
    it("should return false when Redis credentials are missing", async () => {
      vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
      vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
      const { isRateLimitConfigured } = await import("@/lib/config");
      expect(isRateLimitConfigured()).toBe(false);
    });

    it("should return false when Redis credentials are partial", async () => {
      vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
      vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
      const { isRateLimitConfigured } = await import("@/lib/config");
      expect(isRateLimitConfigured()).toBe(false);
    });

    it("should return true when Redis credentials are complete", async () => {
      vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
      vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token123");
      const { isRateLimitConfigured } = await import("@/lib/config");
      expect(isRateLimitConfigured()).toBe(true);
    });
  });

  // ===========================================================================
  // shouldEnableCache()
  // ===========================================================================

  describe("shouldEnableCache", () => {
    it("should return false in development mode", async () => {
      vi.stubEnv("NODE_ENV", "development");
      const { shouldEnableCache } = await import("@/lib/config");
      expect(shouldEnableCache()).toBe(false);
    });

    it("should return true in production mode", async () => {
      vi.stubEnv("NODE_ENV", "production");
      const { shouldEnableCache } = await import("@/lib/config");
      expect(shouldEnableCache()).toBe(true);
    });

    it("should return true in test mode", async () => {
      vi.stubEnv("NODE_ENV", "test");
      const { shouldEnableCache } = await import("@/lib/config");
      expect(shouldEnableCache()).toBe(true);
    });
  });

  // ===========================================================================
  // getEnvironment()
  // ===========================================================================

  describe("getEnvironment", () => {
    it("should return current NODE_ENV", async () => {
      vi.stubEnv("NODE_ENV", "production");
      const { getEnvironment } = await import("@/lib/config");
      expect(getEnvironment()).toBe("production");
    });
  });
});

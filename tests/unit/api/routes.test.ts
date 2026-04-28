/**
 * =============================================================================
 * API ROUTE HANDLER UNIT TESTS
 * =============================================================================
 *
 * Tests for app/api/health/route.ts GET handler.
 * Mocks DB, Redis fetch, and env vars.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("npm_package_version", "1.2.3");
vi.stubEnv("PAYMENT_PROVIDER", "stripe");
vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_123");
vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test_123");
vi.stubEnv("STRIPE_TIER_TWO_MONTHLY_PRICE_ID", "price_starter_monthly");
vi.stubEnv("STRIPE_TIER_TWO_YEARLY_PRICE_ID", "price_starter_yearly");
vi.stubEnv("STRIPE_TIER_TWO_LIFETIME_PRICE_ID", "price_starter_lifetime");
vi.stubEnv("STRIPE_TIER_THREE_MONTHLY_PRICE_ID", "price_pro_monthly");
vi.stubEnv("STRIPE_TIER_THREE_YEARLY_PRICE_ID", "price_pro_yearly");
vi.stubEnv("STRIPE_TIER_THREE_LIFETIME_PRICE_ID", "price_pro_lifetime");
vi.stubEnv("QSTASH_TOKEN", "qst_test_123");
vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current");
vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next");

// Mock DB
const mockExecute = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    execute: (...args: unknown[]) => mockExecute(...args),
  },
}));

// Mock drizzle-orm
vi.mock("drizzle-orm", () => ({
  sql: (strings: TemplateStringsArray) => strings.join(""),
}));

// Mock global fetch for Redis ping
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// =============================================================================
// TESTS
// =============================================================================

describe("Health Check API Route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("should return 200 with healthy status when all deps are up", async () => {
    // DB is healthy
    mockExecute.mockResolvedValue([]);

    // Redis is healthy
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token_abc");
    mockFetch.mockResolvedValue({ ok: true });

    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe("healthy");
    expect(body.version).toBe("1.2.3");
    expect(body.dependencies).toBeUndefined();
  });

  it("should return 503 when database is unhealthy", async () => {
    // DB throws
    mockExecute.mockRejectedValue(new Error("Connection refused"));

    // Redis not configured
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("unhealthy");
    expect(body.dependencies).toBeUndefined();
  });

  it("should report unhealthy when Redis is unconfigured", async () => {
    mockExecute.mockResolvedValue([]);
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("unhealthy");
    expect(body.dependencies).toBeUndefined();
  });

  it("should report unhealthy payment provider when env vars are missing", async () => {
    mockExecute.mockResolvedValue([]);
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");

    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("unhealthy");
    expect(body.dependencies).toBeUndefined();
  });

  it("should not expose internal dependency details on the public health endpoint", async () => {
    mockExecute.mockRejectedValue(new Error("Connection refused"));
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({
      status: "unhealthy",
      timestamp: expect.any(String),
      version: "1.2.3",
      uptime: expect.any(Number),
    });
    expect(JSON.stringify(body)).not.toContain("Database unreachable");
    expect(JSON.stringify(body)).not.toContain("STRIPE_SECRET_KEY");
  });

  it("should include uptime in seconds", async () => {
    mockExecute.mockResolvedValue([]);
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    const body = await response.json();

    expect(body.uptime).toBeTypeOf("number");
    expect(body.uptime).toBeGreaterThanOrEqual(0);
  });

  it("should return ISO timestamp", async () => {
    mockExecute.mockResolvedValue([]);
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    const body = await response.json();

    expect(body.timestamp).toBeTruthy();
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);
  });
});

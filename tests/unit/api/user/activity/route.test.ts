/**
 * =============================================================================
 * API ROUTE HANDLER UNIT TESTS
 * =============================================================================
 *
 * Tests for app/api/user/activity/route.ts GET handler.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

// Mock next-intl/server
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

// Mock @/lib/auth/server
const mockGetUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: () => mockGetUser(),
    },
  }),
}));

// Mock @/lib/activity
const mockGetUserActivityLogs = vi.fn();
vi.mock("@/lib/activity", () => ({
  getUserActivityLogs: (...args: unknown[]) => mockGetUserActivityLogs(...args),
}));

// =============================================================================
// TESTS
// =============================================================================

// Mock rate limiting
vi.mock("@/lib/ratelimit/with-rate-limit", () => ({
  checkRateLimit: vi.fn().mockResolvedValue({ success: true, limit: 100, remaining: 99, reset: 0 }),
}));

vi.mock("@/lib/ratelimit", () => ({
  createRateLimitResponse: vi.fn(),
  rateLimit: vi.fn().mockResolvedValue({ success: true, limit: 100, remaining: 99, reset: 0 }),
  getRateLimitHeaders: vi.fn().mockReturnValue({}),
  isRateLimitingEnabled: vi.fn().mockReturnValue(false),
}));

describe("User Activity API Route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("should return 401 if user is not authenticated", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    const { GET } = await import("@/app/api/user/activity/route");
    const req = new Request("http://localhost/api/user/activity");
    const response = await GET(req as any);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe("unauthorized");
  });

  it("should return 200 and formatted logs for valid user", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    mockGetUserActivityLogs.mockResolvedValue([
      {
        id: "log-1",
        action: "login",
        description: "User logged in",
        metadata: JSON.stringify({ ip: "127.0.0.1" }),
        createdAt: new Date("2023-01-01T00:00:00Z"),
      },
      {
        id: "log-2",
        action: "update_profile",
        description: "User updated profile",
        metadata: null,
        createdAt: new Date("2023-01-02T00:00:00Z"),
      },
    ]);

    const { GET } = await import("@/app/api/user/activity/route");
    const req = new Request("http://localhost/api/user/activity");
    const response = await GET(req as any);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toHaveLength(2);
    expect(body[0].id).toBe("log-1");
    expect(body[0].metadata).toEqual({ ip: "127.0.0.1" });
    expect(body[1].id).toBe("log-2");
    expect(body[1].metadata).toBeNull();
  });

  it("should parse array metadata correctly", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    mockGetUserActivityLogs.mockResolvedValue([
      {
        id: "log-1",
        action: "batch_update",
        description: "Updated items",
        metadata: JSON.stringify(["item1", "item2"]),
        createdAt: new Date("2023-01-01T00:00:00Z"),
      },
    ]);

    const { GET } = await import("@/app/api/user/activity/route");
    const req = new Request("http://localhost/api/user/activity");
    const response = await GET(req as any);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body[0].metadata).toEqual(["item1", "item2"]);
  });

  it("should fallback to null for invalid JSON metadata", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    mockGetUserActivityLogs.mockResolvedValue([
      {
        id: "log-1",
        action: "error_action",
        description: "Something happened",
        metadata: "invalid-json-string", // Not a JSON string
        createdAt: new Date("2023-01-01T00:00:00Z"),
      },
    ]);

    const { GET } = await import("@/app/api/user/activity/route");
    const req = new Request("http://localhost/api/user/activity");
    const response = await GET(req as any);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body[0].metadata).toBeNull();
  });

  it("should fallback to null for valid JSON primitives", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    mockGetUserActivityLogs.mockResolvedValue([
      {
        id: "log-1",
        action: "primitive_action",
        description: "Number metadata",
        metadata: "42", // Valid JSON, but primitive number
        createdAt: new Date("2023-01-01T00:00:00Z"),
      },
      {
        id: "log-2",
        action: "primitive_action_2",
        description: "String metadata",
        metadata: '"just a string"', // Valid JSON, but primitive string
        createdAt: new Date("2023-01-02T00:00:00Z"),
      },
    ]);

    const { GET } = await import("@/app/api/user/activity/route");
    const req = new Request("http://localhost/api/user/activity");
    const response = await GET(req as any);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body[0].metadata).toBeNull();
    expect(body[1].metadata).toBeNull();
  });

  it("should pass limit param from URL and bound it", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    mockGetUserActivityLogs.mockResolvedValue([]);

    const { GET } = await import("@/app/api/user/activity/route");

    // Test with explicit limit
    const req1 = new Request("http://localhost/api/user/activity?limit=10");
    await GET(req1 as any);
    expect(mockGetUserActivityLogs).toHaveBeenCalledWith("user-123", 10);

    // Test with default limit (50)
    const req2 = new Request("http://localhost/api/user/activity");
    await GET(req2 as any);
    expect(mockGetUserActivityLogs).toHaveBeenCalledWith("user-123", 50);

    // Test with max limit bound (100)
    const req3 = new Request("http://localhost/api/user/activity?limit=200");
    await GET(req3 as any);
    expect(mockGetUserActivityLogs).toHaveBeenCalledWith("user-123", 100);
  });

  it("should return 500 when getUserActivityLogs throws", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    mockGetUserActivityLogs.mockRejectedValue(new Error("Database error"));

    // Prevent console.error from dirtying test output
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { GET } = await import("@/app/api/user/activity/route");
    const req = new Request("http://localhost/api/user/activity");
    const response = await GET(req as any);
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.error).toBe("fetchFailed");

    consoleSpy.mockRestore();
  });
});

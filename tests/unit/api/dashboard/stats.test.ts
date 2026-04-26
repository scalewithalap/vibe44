/**
 * =============================================================================
 * DASHBOARD STATS API UNIT TESTS
 * =============================================================================
 *
 * Tests for app/api/dashboard/stats/route.ts GET handler.
 * Mocks DB, Supabase Auth, and next-intl.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

// Mock next-intl
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

// Mock Supabase auth client
const mockGetUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: (...args: unknown[]) => mockGetUser(...args),
    },
  }),
}));

// Mock cookies (required by @/lib/auth/server -> createClient -> cookies())
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn().mockReturnValue(undefined),
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
  }),
}));

// Mock DB operators and schema
vi.mock("drizzle-orm", () => ({
  eq: vi.fn(),
  count: vi.fn(),
}));

vi.mock("@/lib/db/schema", () => ({
  projects: { userId: "projects_userId" },
  subscriptions: {
    userId: "subscriptions_userId",
    status: "subscriptions_status",
    currentPeriodEnd: "subscriptions_currentPeriodEnd",
  },
  profiles: {
    id: "profiles_id",
    fullName: "profiles_fullName",
    avatarUrl: "profiles_avatarUrl",
    role: "profiles_role",
    subscriptionTier: "profiles_subscriptionTier",
  },
}));

// Better mock DB structure that returns unique chain for each query
const createQueryChain = (resolveValue: any) => {
  const limitMock = vi.fn().mockResolvedValue(resolveValue);
  const whereMock = vi.fn().mockReturnValue({
    limit: limitMock,
    then: (resolve: any) => resolve(resolveValue),
  });
  const fromMock = vi.fn().mockReturnValue({
    where: whereMock,
    then: (resolve: any) => resolve(resolveValue),
  });
  return { from: fromMock };
};

const mockSelect = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    select: (...args: unknown[]) => mockSelect(...args),
  },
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

// Helper: create mock NextRequest for handler calls
const mockNextRequest = (method = "GET", body?: any) => {
  const url = "http://localhost:3000/api/test";
  const init: RequestInit = {
    method,
    headers: { "Content-Type": "application/json", "x-real-ip": "127.0.0.1" },
  };
  if (body) init.body = JSON.stringify(body);
  return new Request(url, init) as any;
};

describe("Dashboard Stats API Route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return 401 when user is not authenticated", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
    });

    const { GET } = await import("@/app/api/dashboard/stats/route");
    const response = await GET(mockNextRequest());
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe("unauthorized");
  });

  it("should return formatted dashboard stats on successful fetch", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user_123" } },
    });

    mockSelect
      .mockReturnValueOnce(createQueryChain([{ count: 5 }])) // Project count
      .mockReturnValueOnce(
        createQueryChain([
          {
            status: "active",
            currentPeriodEnd: new Date("2024-01-01").toISOString(),
          },
        ]),
      ) // Subscription
      .mockReturnValueOnce(
        createQueryChain([
          { fullName: "Test User", role: "user", subscriptionTier: "free" },
        ]),
      ); // Profile

    const { GET } = await import("@/app/api/dashboard/stats/route");
    const response = await GET(mockNextRequest());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.projectCount).toBe(5);
    expect(body.subscription).toEqual({
      status: "active",
      currentPeriodEnd: expect.any(String),
    });
    expect(body.profile).toEqual({
      fullName: "Test User",
      role: "user",
      subscriptionTier: "free",
    });
  });

  it("should return 0 projectCount and null for others if DB returns empty arrays", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user_123" } },
    });

    mockSelect
      .mockReturnValueOnce(createQueryChain([])) // Project count
      .mockReturnValueOnce(createQueryChain([])) // Subscription
      .mockReturnValueOnce(createQueryChain([])); // Profile

    const { GET } = await import("@/app/api/dashboard/stats/route");
    const response = await GET(mockNextRequest());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.projectCount).toBe(0);
    expect(body.subscription).toBeNull();
    expect(body.profile).toBeNull();
  });

  it("should return 500 when database fetching fails", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user_123" } },
    });

    // Mock console.error to avoid logging during test
    vi.spyOn(console, "error").mockImplementation(() => {});

    // Force failure
    mockSelect.mockImplementation(() => {
      throw new Error("DB Connection Error");
    });

    const { GET } = await import("@/app/api/dashboard/stats/route");
    const response = await GET(mockNextRequest());
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.error).toBe("fetchFailed");

    // Restore console.error
    vi.mocked(console.error).mockRestore();
  });
});

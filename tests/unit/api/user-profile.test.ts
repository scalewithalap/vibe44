/**
 * =============================================================================
 * USER PROFILE API UNIT TESTS
 * =============================================================================
 *
 * Tests for app/api/user/profile/route.ts.
 * Mocks Supabase, DB, and impersonation.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test";

// Mock next-intl
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

// Mock Supabase
const mockGetUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: (...args: unknown[]) => mockGetUser(...args),
    },
  }),
}));

// Mock DB
const mockDbSelect = vi.fn();
const mockDbUpdate = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    select: (...args: unknown[]) => mockDbSelect(...args),
    update: (...args: unknown[]) => mockDbUpdate(...args),
  },
}));

// Mock schema
vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "id",
    email: "email",
    fullName: "fullName",
    avatarUrl: "avatarUrl",
    tagline: "tagline",
    role: "role",
    subscriptionTier: "subscriptionTier",
    onboardingCompleted: "onboardingCompleted",
    onboardingStep: "onboardingStep",
    experienceLevel: "experienceLevel",
    goals: "goals",
    productUsage: "productUsage",
    createdAt: "createdAt",
    updatedAt: "updatedAt",
  },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn(),
}));

// Mock impersonation
const mockGetEffectiveUserId = vi.fn();
vi.mock("@/lib/super-admin/impersonation", () => ({
  getEffectiveUserId: (...args: unknown[]) => mockGetEffectiveUserId(...args),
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

describe("User Profile API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/user/profile", () => {
    it("should return 401 if user is not authenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { GET } = await import("@/app/api/user/profile/route");
      const response = await GET(mockNextRequest());
      const body = await response.json();

      expect(response.status).toBe(401);
      expect(body.error).toBe("Unauthorized");
    });

    it("should return profile when authenticated", async () => {
      const mockUser = { id: "user_123", app_metadata: { provider: "google" } };
      mockGetUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });
      mockGetEffectiveUserId.mockResolvedValue("user_123");

      const mockProfile = {
        id: "user_123",
        email: "test@example.com",
        fullName: "Test User",
        avatarUrl: "https://example.com/avatar.png",
      };

      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockProfile]),
        }),
      });

      const { GET } = await import("@/app/api/user/profile/route");
      const response = await GET(mockNextRequest());
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body).toEqual(
        expect.objectContaining({
          ...mockProfile,
          authProvider: "google",
          isImpersonating: false,
        }),
      );
    });

    it("should return impersonated profile when impersonation is active", async () => {
      const mockAdminUser = { id: "admin_123" };
      mockGetUser.mockResolvedValue({
        data: { user: mockAdminUser },
        error: null,
      });
      mockGetEffectiveUserId.mockResolvedValue("target_123");

      const mockTargetProfile = {
        id: "target_123",
        email: "target@example.com",
        fullName: "Target User",
      };

      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockTargetProfile]),
        }),
      });

      const { GET } = await import("@/app/api/user/profile/route");
      const response = await GET(mockNextRequest());
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.id).toBe("target_123");
      expect(body.isImpersonating).toBe(true);
      expect(body.authProvider).toBe("unknown");
    });

    it("should return 404 if profile does not exist", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });
      mockGetEffectiveUserId.mockResolvedValue("user_123");

      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const { GET } = await import("@/app/api/user/profile/route");
      const response = await GET(mockNextRequest());
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body.error).toBe("userNotFound");
    });

    it("should return 500 on unexpected error", async () => {
      mockGetUser.mockRejectedValue(new Error("Database connection failed"));

      const { GET } = await import("@/app/api/user/profile/route");
      const response = await GET(mockNextRequest());
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body.error).toBe("fetchFailed");
    });
  });

  describe("PATCH /api/user/profile", () => {
    it("should return 401 if user is not authenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { PATCH } = await import("@/app/api/user/profile/route");
      const request = new Request("http://localhost/api/user/profile", {
        method: "PATCH",
        body: JSON.stringify({ fullName: "New Name" }),
      });
      const response = await PATCH(request as any);
      const body = await response.json();

      expect(response.status).toBe(401);
      expect(body.error).toBe("unauthorized");
    });

    it("should update profile when authenticated and input is valid", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });

      const updateData = {
        fullName: "Updated Name",
        experienceLevel: "expert",
      };

      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi
              .fn()
              .mockResolvedValue([{ id: "user_123", ...updateData }]),
          }),
        }),
      });

      const { PATCH } = await import("@/app/api/user/profile/route");
      const request = new Request("http://localhost/api/user/profile", {
        method: "PATCH",
        body: JSON.stringify(updateData),
      });
      const response = await PATCH(request as any);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.fullName).toBe("Updated Name");
      expect(body.experienceLevel).toBe("expert");
    });

    it("should return 400 when input validation fails", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });

      const { PATCH } = await import("@/app/api/user/profile/route");
      const request = new Request("http://localhost/api/user/profile", {
        method: "PATCH",
        body: JSON.stringify({ fullName: "" }), // Min 1 character required by schema
      });
      const response = await PATCH(request as any);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.error).toBe("invalidInput");
      expect(body.details).toBeUndefined();
    });

    it("should return 500 on unexpected error during update", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });
      mockDbUpdate.mockImplementation(() => {
        throw new Error("Update failed");
      });

      const { PATCH } = await import("@/app/api/user/profile/route");
      const request = new Request("http://localhost/api/user/profile", {
        method: "PATCH",
        body: JSON.stringify({ fullName: "New Name" }),
      });
      const response = await PATCH(request as any);
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body.error).toBe("updateFailed");
    });
  });
});

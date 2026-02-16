/**
 * =============================================================================
 * AUTH SERVER UTILITIES UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/auth/server.ts utilities (getUser, getSession, requireUser).
 * Mocks Supabase SSR client and Next.js cookies.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");
vi.stubEnv(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test",
);

// Mock cookies
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
  }),
}));

// Track the mocked auth calls
const mockGetUser = vi.fn();
const mockGetSession = vi.fn();

// Mock @supabase/ssr to return our controlled client
vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      getUser: mockGetUser,
      getSession: mockGetSession,
    },
  })),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("Auth Server Utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // getUser
  // ---------------------------------------------------------------------------

  describe("getUser", () => {
    it("should return user when authenticated", async () => {
      const mockUser = { id: "user_123", email: "test@example.com" };
      mockGetUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const { getUser } = await import("@/lib/auth/server");
      const user = await getUser();

      expect(user).toEqual(mockUser);
      expect(mockGetUser).toHaveBeenCalledOnce();
    });

    it("should return null when not authenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { getUser } = await import("@/lib/auth/server");
      const user = await getUser();

      expect(user).toBeNull();
    });

    it("should return null when auth error occurs", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: { message: "Token expired" },
      });

      const { getUser } = await import("@/lib/auth/server");
      const user = await getUser();

      expect(user).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // getSession
  // ---------------------------------------------------------------------------

  describe("getSession", () => {
    it("should return session when active", async () => {
      const mockSession = {
        access_token: "token_abc",
        user: { id: "user_123" },
      };
      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const { getSession } = await import("@/lib/auth/server");
      const session = await getSession();

      expect(session).toEqual(mockSession);
      expect(mockGetSession).toHaveBeenCalledOnce();
    });

    it("should return null when no session", async () => {
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      const { getSession } = await import("@/lib/auth/server");
      const session = await getSession();

      expect(session).toBeNull();
    });

    it("should return null on session error", async () => {
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: { message: "Session expired" },
      });

      const { getSession } = await import("@/lib/auth/server");
      const session = await getSession();

      expect(session).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // requireUser
  // ---------------------------------------------------------------------------

  describe("requireUser", () => {
    it("should return user when authenticated", async () => {
      const mockUser = { id: "user_123", email: "test@example.com" };
      mockGetUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const { requireUser } = await import("@/lib/auth/server");
      const user = await requireUser();

      expect(user).toEqual(mockUser);
    });

    it("should throw when not authenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { requireUser } = await import("@/lib/auth/server");

      await expect(requireUser()).rejects.toThrow("Authentication required");
    });
  });
});

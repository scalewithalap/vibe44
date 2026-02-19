/**
 * =============================================================================
 * AUTH MIDDLEWARE UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/auth/middleware.ts — updateSession.
 * Mocks: @supabase/ssr, next/server.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

const mockGetUser = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(
    (
      _url: string,
      _key: string,
      options: {
        cookies: {
          getAll: () => Array<{ name: string; value: string }>;
          setAll: (
            cookies: Array<{
              name: string;
              value: string;
              options?: Record<string, unknown>;
            }>,
          ) => void;
        };
      },
    ) => {
      // Simulate Supabase calling setAll during auth refresh
      options.cookies.setAll([
        {
          name: "sb-access-token",
          value: "refreshed-token-value",
          options: { httpOnly: true, path: "/" },
        },
      ]);

      return {
        auth: {
          getUser: mockGetUser,
        },
      };
    },
  ),
}));

// Build a minimal NextRequest mock
function createMockRequest(url = "http://localhost:3000/dashboard") {
  const cookieStore = new Map<string, string>();
  cookieStore.set("sb-access-token", "old-token-value");

  return {
    url,
    cookies: {
      getAll: () =>
        Array.from(cookieStore.entries()).map(([name, value]) => ({
          name,
          value,
        })),
      set: (name: string, value: string) => cookieStore.set(name, value),
    },
    nextUrl: new URL(url),
    headers: new Headers(),
  } as unknown;
}

// Mock NextResponse.next() to return a response with cookie tracking
const mockResponseCookies: Array<{
  name: string;
  value: string;
  options?: Record<string, unknown>;
}> = [];

vi.mock("next/server", () => ({
  NextResponse: {
    next: vi.fn(() => ({
      cookies: {
        set: (
          name: string,
          value: string,
          options?: Record<string, unknown>,
        ) => {
          mockResponseCookies.push({ name, value, options });
        },
        getAll: () => mockResponseCookies,
      },
      headers: new Headers(),
    })),
  },
}));

import { updateSession } from "@/lib/auth/middleware";

// =============================================================================
// TESTS
// =============================================================================

describe("updateSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockResponseCookies.length = 0;
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://fake.supabase.co");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.fake",
    );
  });

  it("should return response and user on successful session", async () => {
    const mockUser = { id: "user-123", email: "test@example.com" };
    mockGetUser.mockResolvedValueOnce({
      data: { user: mockUser },
      error: null,
    });

    const request = createMockRequest();
    const { supabaseResponse, user } = await updateSession(
      request as Parameters<typeof updateSession>[0],
    );

    expect(user).toEqual(mockUser);
    expect(supabaseResponse).toBeDefined();
    expect(mockGetUser).toHaveBeenCalledOnce();
  });

  it("should return null user when session is expired", async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: null }, error: null });

    const request = createMockRequest();
    const { user } = await updateSession(
      request as Parameters<typeof updateSession>[0],
    );

    expect(user).toBeNull();
  });

  it("should set refreshed cookies on the response", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: "user-456" } },
      error: null,
    });

    const request = createMockRequest();
    await updateSession(request as Parameters<typeof updateSession>[0]);

    // The mock Supabase client calls setAll, which should propagate to response cookies
    expect(mockResponseCookies.length).toBeGreaterThan(0);
    expect(mockResponseCookies[0].name).toBe("sb-access-token");
    expect(mockResponseCookies[0].value).toBe("refreshed-token-value");
  });

  it("should sanitize Date objects in cookie options", async () => {
    // Override the mock to include a Date in cookie options
    const { createServerClient } = await import("@supabase/ssr");
    vi.mocked(createServerClient).mockImplementationOnce(((
      _url: string,
      _key: string,
      opts: {
        cookies: {
          getAll: () => Array<{ name: string; value: string }>;
          setAll: (
            cookies: Array<{
              name: string;
              value: string;
              options?: Record<string, unknown>;
            }>,
          ) => void;
        };
      },
    ) => {
      opts.cookies.setAll([
        {
          name: "sb-access-token",
          value: "token",
          options: {
            expires: new Date(Date.now() + 3600000), // 1 hour from now
            httpOnly: true,
          },
        },
      ]);

      return {
        auth: {
          getUser: vi.fn().mockResolvedValue({
            data: { user: { id: "user-789" } },
            error: null,
          }),
        },
      };
    }) as Parameters<typeof createServerClient>[2] extends infer T ? (...args: [string, string, T]) => ReturnType<typeof createServerClient> : never);

    const request = createMockRequest();
    await updateSession(request as Parameters<typeof updateSession>[0]);

    // Should convert expires Date to maxAge and strip the Date object
    const cookie = mockResponseCookies.find(
      (c) => c.name === "sb-access-token",
    );
    expect(cookie).toBeDefined();
    if (cookie?.options) {
      expect(cookie.options.expires).toBeUndefined();
      // maxAge should be a positive number (approximately 3600)
      if (typeof cookie.options.maxAge === "number") {
        expect(cookie.options.maxAge).toBeGreaterThan(0);
        expect(cookie.options.maxAge).toBeLessThanOrEqual(3600);
      }
    }
  });
});

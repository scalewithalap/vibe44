import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * These tests intentionally mock the cookie store and Drizzle select chain at
 * the module boundary. The production code reads `next/headers` and the DB at
 * call time, so every test imports after `vi.resetModules()` to exercise fresh
 * secret resolution and fresh read-time profile validation.
 */
const {
  mockCookieGet,
  mockCookieSet,
  mockCookieDelete,
  mockSelect,
  mockLimit,
} = vi.hoisted(() => ({
  mockCookieGet: vi.fn(),
  mockCookieSet: vi.fn(),
  mockCookieDelete: vi.fn(),
  mockSelect: vi.fn(),
  mockLimit: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: mockCookieGet,
    set: mockCookieSet,
    delete: mockCookieDelete,
  })),
}));

vi.mock("@/lib/config", () => ({
  IMPERSONATION_MAX_AGE_SECONDS: 3600,
  isDevMode: vi.fn(() => true),
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: mockSelect,
  },
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "profiles.id",
    email: "profiles.email",
    role: "profiles.role",
  },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((column: unknown, value: unknown) => ({ column, value })),
}));

function setupProfileQueries(results: unknown[][]): void {
  // readImpersonationCookie() performs exactly two profile lookups: admin then target.
  const queue = [...results];
  mockLimit.mockImplementation(() => Promise.resolve(queue.shift() ?? []));
  mockSelect.mockReturnValue({
    from: vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue({
        limit: mockLimit,
      }),
    }),
  });
}

function payload(startedAt = new Date().toISOString()) {
  // Keep the fixture realistic enough to verify signing without leaking raw ids.
  return {
    targetUserId: "target-user",
    targetEmail: "target@example.com",
    adminUserId: "admin-user",
    adminEmail: "admin@example.com",
    startedAt,
  };
}

describe("admin impersonation cookies", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    vi.stubEnv("NEXT_AUTH_SECRET", "test-impersonation-secret");
    setupProfileQueries([
      [{ id: "admin-user", email: "admin-current@example.com", role: "super-admin" }],
      [{ id: "target-user", email: "target-current@example.com", role: "user" }],
    ]);
  });

  it("stores a signed cookie instead of raw JSON payload", async () => {
    const { setImpersonationCookie } = await import(
      "@/lib/super-admin/impersonation"
    );

    await setImpersonationCookie(payload());

    const signedValue = mockCookieSet.mock.calls[0]?.[1] as string;
    expect(signedValue).toContain(".");
    expect(signedValue).not.toContain("target-user");
    expect(signedValue).not.toContain("admin-user");
  });

  it("revalidates admin and target state before trusting a signed cookie", async () => {
    const { signImpersonationPayload } = await import(
      "@/lib/super-admin/impersonation-cookie"
    );
    const { readImpersonationCookie } = await import("@/lib/super-admin/impersonation");
    mockCookieGet.mockReturnValue({ value: signImpersonationPayload(payload()) });

    const result = await readImpersonationCookie();

    expect(result).toMatchObject({
      targetUserId: "target-user",
      targetEmail: "target-current@example.com",
      adminUserId: "admin-user",
      adminEmail: "admin-current@example.com",
    });
    expect(mockCookieDelete).not.toHaveBeenCalled();
  });

  it("rejects tampered cookie values", async () => {
    const { signImpersonationPayload } = await import(
      "@/lib/super-admin/impersonation-cookie"
    );
    const { readImpersonationCookie } = await import("@/lib/super-admin/impersonation");
    mockCookieGet.mockReturnValue({
      value: `${signImpersonationPayload(payload())}tampered`,
    });

    await expect(readImpersonationCookie()).resolves.toBeNull();
    expect(mockCookieDelete).toHaveBeenCalledWith("impersonation-context");
  });

  it("rejects target super-admin impersonation at read time", async () => {
    const { signImpersonationPayload } = await import(
      "@/lib/super-admin/impersonation-cookie"
    );
    const { readImpersonationCookie } = await import("@/lib/super-admin/impersonation");
    setupProfileQueries([
      [{ id: "admin-user", email: "admin-current@example.com", role: "super-admin" }],
      [
        {
          id: "target-user",
          email: "target-current@example.com",
          role: "super-admin",
        },
      ],
    ]);
    mockCookieGet.mockReturnValue({ value: signImpersonationPayload(payload()) });

    await expect(readImpersonationCookie()).resolves.toBeNull();
    expect(mockCookieDelete).toHaveBeenCalledWith("impersonation-context");
  });

  it("only applies impersonation for the admin who owns the signed cookie", async () => {
    const { signImpersonationPayload } = await import(
      "@/lib/super-admin/impersonation-cookie"
    );
    const { getEffectiveUserId } = await import("@/lib/super-admin/impersonation");
    setupProfileQueries([
      [{ id: "admin-user", email: "admin-current@example.com", role: "super-admin" }],
      [{ id: "target-user", email: "target-current@example.com", role: "user" }],
      [{ id: "admin-user", email: "admin-current@example.com", role: "super-admin" }],
      [{ id: "target-user", email: "target-current@example.com", role: "user" }],
    ]);
    mockCookieGet.mockReturnValue({ value: signImpersonationPayload(payload()) });

    await expect(getEffectiveUserId("different-admin")).resolves.toBe(
      "different-admin",
    );
    await expect(getEffectiveUserId("admin-user")).resolves.toBe("target-user");
  });
});

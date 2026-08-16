/**
 * =============================================================================
 * DELETE PROJECT SERVER ACTION UNIT TESTS
 * =============================================================================
 *
 * Tests for app/actions/projects.ts — deleteProject.
 *
 * Mocks: Supabase auth, Drizzle DB, next-intl, next/cache, activity logger.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");
vi.stubEnv("SUPABASE_SECRET_KEY", "test_secret_key");
vi.stubEnv(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test",
);

// Mock cookies (required by @/lib/auth/server -> createClient -> cookies())
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn().mockReturnValue(undefined),
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
  }),
}));

// Mock next/cache
vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
  unstable_cache: vi.fn((fn: () => unknown) => fn),
}));

// Mock next-intl
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

// Mock Sentry
vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

// Mock activity logging
vi.mock("@/lib/activity", () => ({
  logActivity: vi.fn(),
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

// Mock DB
const mockSelectWhere = vi.fn();
const mockDeleteWhere = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: (...args: unknown[]) => mockSelectWhere(...args),
      }),
    }),
    delete: () => ({
      where: (...args: unknown[]) => mockDeleteWhere(...args),
    }),
  },
}));

// Mock schema
vi.mock("@/lib/db/schema", () => ({
  projects: {
    id: "id",
    userId: "userId",
    title: "title",
    createdAt: "createdAt",
  },
  profiles: {
    id: "id",
  },
}));

// Mock drizzle-orm operators
vi.mock("drizzle-orm", () => ({
  eq: vi.fn(),
  and: vi.fn(),
  desc: vi.fn(),
  or: vi.fn(),
  lt: vi.fn(),
  gt: vi.fn(),
  count: vi.fn(),
}));

// Mock config/app
vi.mock("@/lib/config/app", () => ({
  isProjectsEnabled: vi.fn().mockReturnValue(true),
}));

// Mock config/pricing
vi.mock("@/lib/config/pricing", () => ({
  getPricingTier: vi.fn().mockReturnValue({ projectLimit: 10 }),
  getDefaultTierId: vi.fn().mockReturnValue("free"),
}));

// Mock config/cache
vi.mock("@/lib/config/cache", () => ({
  cachedQuery: (fn: () => unknown) => fn,
  CACHE_TAGS: {
    user: "user",
    projects: "projects",
  },
  CACHE_TTL: { short: 60, medium: 300, long: 3600, day: 86400 },
}));

// Mock impersonation
vi.mock("@/lib/super-admin/impersonation", () => ({
  getEffectiveUserId: vi.fn().mockImplementation((id: string) => id),
}));

// Mock validations
vi.mock("@/lib/validations", () => ({
  getProjectSchemas: () => ({
    delete: {
      safeParse: (input: unknown) => {
        const inp = input as { id?: string };
        if (!inp || !inp.id) {
          return {
            success: false,
            error: { flatten: () => ({ fieldErrors: {} }) },
          };
        }
        return { success: true, data: inp };
      },
    },
    create: {
      safeParse: (input: unknown) => ({ success: true, data: input }),
    },
    update: {
      safeParse: (input: unknown) => ({ success: true, data: input }),
    },
  }),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("deleteProject", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default: authenticated user
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user_123", email: "test@example.com" } },
      error: null,
    });
  });

  it("should return featureDisabled when projects are disabled", async () => {
    const { isProjectsEnabled } = await import("@/lib/config/app");
    vi.mocked(isProjectsEnabled).mockReturnValueOnce(false);

    const { deleteProject } = await import("@/app/actions/projects");
    const result = await deleteProject({ id: "proj_123" });

    expect(result.success).toBe(false);
    expect(result.error).toBe("featureDisabled");
  });

  it("should return invalidInput when input fails validation", async () => {
    const { deleteProject } = await import("@/app/actions/projects");
    const result = await deleteProject({} as { id: string });

    expect(result.success).toBe(false);
    expect(result.error).toBe("invalidInput");
  });

  it("should return unauthorized when user is not authenticated", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const { deleteProject } = await import("@/app/actions/projects");
    const result = await deleteProject({ id: "proj_123" });

    expect(result.success).toBe(false);
    expect(result.error).toBe("unauthorized");
  });

  it("should return notFound when project does not exist", async () => {
    mockSelectWhere.mockResolvedValueOnce([]);

    const { deleteProject } = await import("@/app/actions/projects");
    const result = await deleteProject({ id: "proj_nonexistent" });

    expect(result.success).toBe(false);
    expect(result.error).toBe("notFound");
  });

  it("should delete the project and revalidate paths on success", async () => {
    mockSelectWhere.mockResolvedValueOnce([
      { id: "proj_123", userId: "user_123", title: "Test Project" },
    ]);
    mockDeleteWhere.mockResolvedValueOnce(undefined);

    const { deleteProject } = await import("@/app/actions/projects");
    const result = await deleteProject({ id: "proj_123" });

    expect(result.success).toBe(true);
    expect(mockDeleteWhere).toHaveBeenCalled();

    const { revalidatePath } = await import("next/cache");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/projects");
  });
});

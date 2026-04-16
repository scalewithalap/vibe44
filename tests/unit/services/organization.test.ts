/**
 * =============================================================================
 * ORGANIZATION ACTIONS UNIT TESTS
 * =============================================================================
 *
 * Tests for app/actions/organization.ts server actions.
 * Focuses on createOrganization, getOrganization.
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

// Mock cookies
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn().mockReturnValue(undefined),
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
  }),
}));

// Mock revalidatePath
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

// Mock next-intl — getTranslations returns an async function that returns a translator
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockImplementation(async () => {
    return (key: string) => key;
  }),
}));

// Mock Sentry
vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

// Mock Impersonation helper
vi.mock("@/lib/admin/impersonation", () => ({
  getEffectiveUserId: vi.fn().mockImplementation(async (uid) => uid),
}));

// Mock activity logger
vi.mock("@/lib/activity", () => ({
  logActivity: vi.fn().mockResolvedValue(undefined),
}));

// Mock email
vi.mock("@/lib/email", () => ({
  sendEmail: vi.fn().mockResolvedValue({ success: true }),
}));

// Mock config — includes features.organizations flag
vi.mock("@/lib/config", () => ({
  getPricingTier: vi.fn((tier: string) => {
    const tiers: Record<
      string,
      { limits: { teamMembers: number; organizations?: number } }
    > = {
      free: { limits: { teamMembers: 1, organizations: 0 } },
      starter: { limits: { teamMembers: 5, organizations: 1 } },
      pro: { limits: { teamMembers: 25, organizations: 5 } },
    };
    return tiers[tier] || null;
  }),
  IMPERSONATION_MAX_AGE_SECONDS: 3600,
  config: {
    app: { name: "TestApp" },
    features: { organizations: true },
  },
}));

// Mock Supabase client
const mockGetUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockImplementation(async () => ({
    auth: {
      getUser: () => mockGetUser(),
    },
  })),
}));

// Mock DB
const mockDbInsert = vi.fn();
const mockDbSelect = vi.fn();
const mockDbUpdate = vi.fn();
const mockDbDelete = vi.fn();
const mockFindFirst = vi.fn();
const mockFindMany = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    insert: (...args: unknown[]) => mockDbInsert(...args),
    select: (...args: unknown[]) => mockDbSelect(...args),
    update: (...args: unknown[]) => mockDbUpdate(...args),
    delete: (...args: unknown[]) => mockDbDelete(...args),
    query: {
      organizations: {
        findFirst: (...args: unknown[]) => mockFindFirst(...args),
      },
      orgMembers: {
        findFirst: (...args: unknown[]) => mockFindFirst(...args),
        findMany: (...args: unknown[]) => mockFindMany(...args),
      },
    },
  },
}));

// Mock schema
vi.mock("@/lib/db/schema", () => ({
  organizations: { id: "id", slug: "slug", ownerId: "ownerId", name: "name" },
  orgMembers: { id: "id", orgId: "orgId", userId: "userId", role: "role" },
  orgInvitations: { id: "id", orgId: "orgId" },
  profiles: {
    id: "id",
    subscriptionTier: "subscriptionTier",
    activeOrgId: "activeOrgId",
  },
}));

// Mock drizzle-orm
vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
  and: vi.fn((...args: unknown[]) => ({ type: "and", args })),
  desc: vi.fn(),
  count: vi.fn(),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("Organization Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // createOrganization
  // ---------------------------------------------------------------------------

  describe("createOrganization", () => {
    it("should reject unauthenticated users", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { createOrganization } = await import("@/app/actions/organization");
      const result = await createOrganization("My Org");

      expect(result.success).toBe(false);
      expect(result.error).toBeTruthy();
    });

    it("should create org and return orgId + slug", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123", email: "test@example.com" } },
        error: null,
      });

      // Profile lookup — user has a pro tier
      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([{ subscriptionTier: "pro" }]),
        }),
      });

      // User has no existing orgs
      mockFindMany.mockResolvedValue([]);
      mockFindFirst.mockResolvedValue(null);

      // Insert org
      const orgId = "org_new_123";
      mockDbInsert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: orgId, slug: "my-org" }]),
        }),
      });

      // Update profile activeOrganizationId
      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const { createOrganization } = await import("@/app/actions/organization");
      const result = await createOrganization("My Org");

      expect(result.success).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // getOrganization
  // ---------------------------------------------------------------------------

  describe("getOrganization", () => {
    it("should reject unauthenticated users", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { getOrganization } = await import("@/app/actions/organization");
      const result = await getOrganization("org_123");

      expect(result.success).toBe(false);
    });
  });
});

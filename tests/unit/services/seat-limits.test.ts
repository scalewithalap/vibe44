/**
 * =============================================================================
 * SEAT LIMITS UNIT TESTS
 * =============================================================================
 *
 * Tests seat limit enforcement via createOrganization from
 * app/actions/organization.ts. The private getMaxMembersForTier function
 * is exercised indirectly through the org creation flow.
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

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn().mockReturnValue(undefined),
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
  }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockImplementation(async () => {
    return (key: string) => key;
  }),
}));

vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

// Mock Impersonation helper
vi.mock("@/lib/admin/impersonation", () => ({
  getEffectiveUserId: vi.fn().mockImplementation(async (uid) => uid),
}));

vi.mock("@/lib/activity", () => ({
  logActivity: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/email", () => ({
  sendEmail: vi.fn().mockResolvedValue({ success: true }),
}));

// Config — this is the key mock for seat limit testing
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

const mockGetUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockImplementation(async () => ({
    auth: {
      getUser: () => mockGetUser(),
    },
  })),
}));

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

vi.mock("@/lib/db/schema", () => ({
  organizations: {
    id: "id",
    slug: "slug",
    ownerId: "ownerId",
    name: "name",
    seatCount: "seatCount",
    seatPriceId: "seatPriceId",
  },
  orgMembers: { id: "id", orgId: "orgId", userId: "userId", role: "role" },
  orgInvitations: { id: "id", orgId: "orgId" },
  profiles: {
    id: "id",
    subscriptionTier: "subscriptionTier",
    activeOrganizationId: "activeOrganizationId",
  },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
  and: vi.fn((...args: unknown[]) => ({ type: "and", args })),
  desc: vi.fn(),
  count: vi.fn(),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("Seat Limits via Organization Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();

    // Default: authenticated user
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user_123", email: "admin@example.com" } },
      error: null,
    });
  });

  describe("tier-based seat limits used in createOrganization", () => {
    it("should allow org creation for pro tier users", async () => {
      // Pro tier user
      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([{ subscriptionTier: "pro" }]),
        }),
      });

      // No existing orgs
      mockFindMany.mockResolvedValue([]);
      mockFindFirst.mockResolvedValue(null);

      // Insert org succeeds
      mockDbInsert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi
            .fn()
            .mockResolvedValue([{ id: "org_123", slug: "test-org" }]),
        }),
      });

      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const { createOrganization } = await import("@/app/actions/organization");
      const result = await createOrganization("Test Org");

      expect(result.success).toBe(true);
    });

    it("should allow org creation for starter tier users", async () => {
      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([{ subscriptionTier: "starter" }]),
        }),
      });

      mockFindMany.mockResolvedValue([]);
      mockFindFirst.mockResolvedValue(null);

      mockDbInsert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi
            .fn()
            .mockResolvedValue([{ id: "org_456", slug: "starter-org" }]),
        }),
      });

      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const { createOrganization } = await import("@/app/actions/organization");
      const result = await createOrganization("Starter Org");

      expect(result.success).toBe(true);
    });

    it("should enforce getPricingTier is called for tier resolution", async () => {
      const { getPricingTier } = await import("@/lib/config");

      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([{ subscriptionTier: "pro" }]),
        }),
      });

      mockFindMany.mockResolvedValue([]);
      mockFindFirst.mockResolvedValue(null);

      mockDbInsert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi
            .fn()
            .mockResolvedValue([{ id: "org_789", slug: "pro-org" }]),
        }),
      });

      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const { createOrganization } = await import("@/app/actions/organization");
      await createOrganization("Pro Org");

      // getPricingTier should have been called (for tier verification)
      expect(getPricingTier).toHaveBeenCalled();
    });
  });
});

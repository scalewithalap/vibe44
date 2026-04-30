/**
 * =============================================================================
 * AFFILIATE REGISTRATION ACTION TESTS
 * =============================================================================
 *
 * Covers affiliate application persistence contracts that are easy to regress
 * when the dashboard form changes.
 *
 * =============================================================================
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCreateClient = vi.fn();
const mockGetEffectiveUserId = vi.fn();
// Capture Drizzle payloads so the test verifies persisted values, not only the action result.
const mockInsertValues: unknown[] = [];
const mockUpdateValues: unknown[] = [];

vi.mock("@/lib/auth/server", () => ({
  createClient: (...args: unknown[]) => mockCreateClient(...args),
}));

vi.mock("@/lib/super-admin/impersonation", () => ({
  getEffectiveUserId: (...args: unknown[]) => mockGetEffectiveUserId(...args),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/lib/config", () => ({
  config: {
    app: { url: "https://app.test" },
    // Keep this shape aligned with lib/config/app.ts because schemas are built at module load.
    affiliate: {
      minimumPayoutThresholdInCents: 7_500,
      payoutMethods: ["wise", "paypal", "payoneer"] as const,
    },
  },
}));

vi.mock("@/lib/config/cache", () => ({
  CACHE_TAGS: { affiliates: "affiliates" },
}));

vi.mock("@/lib/config/app", () => ({
  isAffiliatesEnabled: () => true,
}));

vi.mock("@/lib/security/crypto", () => ({
  secureRandomString: () => "abcd",
}));

vi.mock("@/lib/activity", () => ({
  logActivity: vi.fn(),
}));

vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

vi.mock("@/lib/db/schema", () => ({
  affiliates: {
    id: "affiliates.id",
    userId: "affiliates.userId",
    code: "affiliates.code",
    status: "affiliates.status",
    payoutMethod: "affiliates.payoutMethod",
    payoutEmail: "affiliates.payoutEmail",
    applicationNote: "affiliates.applicationNote",
    rejectionReason: "affiliates.rejectionReason",
    updatedAt: "affiliates.updatedAt",
  },
  referrals: {},
  affiliatePayouts: {},
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => []),
      })),
    })),
    insert: vi.fn(() => ({
      values: vi.fn((values: unknown) => {
        mockInsertValues.push(values);
        return {
          returning: vi.fn(() => [{ id: "aff_1" }]),
        };
      }),
    })),
    update: vi.fn(() => ({
      set: vi.fn((values: unknown) => {
        mockUpdateValues.push(values);
        return { where: vi.fn(() => undefined) };
      }),
    })),
  },
}));

vi.mock("drizzle-orm", () => ({
  and: vi.fn((...args: unknown[]) => ({ op: "and", args })),
  desc: vi.fn((value: unknown) => ({ op: "desc", value })),
  eq: vi.fn((left: unknown, right: unknown) => ({ op: "eq", left, right })),
  gte: vi.fn((left: unknown, right: unknown) => ({ op: "gte", left, right })),
}));

describe("affiliate registration action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInsertValues.length = 0;
    mockUpdateValues.length = 0;
    mockCreateClient.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: {
            user: { id: "user_1", email: "partner@example.com" },
          },
        }),
      },
    });
    mockGetEffectiveUserId.mockResolvedValue("user_1");
  });

  it("stores payout method and payout email when applying", async () => {
    const { applyForAffiliate } = await import("@/app/actions/affiliate");

    const result = await applyForAffiliate({
      payoutMethod: "wise",
      payoutEmail: "Partner@Example.com",
    } as never);

    expect(result).toEqual({ success: true, data: { affiliateId: "aff_1" } });
    expect(mockInsertValues[0]).toMatchObject({
      payoutMethod: "wise",
      payoutEmail: "partner@example.com",
    });
  });
});

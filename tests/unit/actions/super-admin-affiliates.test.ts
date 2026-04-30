/**
 * =============================================================================
 * SUPER ADMIN AFFILIATE ACTION TESTS
 * =============================================================================
 *
 * Regression tests for admin-only affiliate payout controls.
 *
 * =============================================================================
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRequireAdmin = vi.fn();
// Queue returned rows to model Drizzle's update(...).returning() branch per test.
const mockUpdateReturning: unknown[][] = [];
const mockRevalidatePath = vi.fn();
const mockRevalidateTag = vi.fn();

vi.mock("@/app/actions/super-admin/_shared", () => ({
  requireAdmin: (...args: unknown[]) => mockRequireAdmin(...args),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
  revalidateTag: (...args: unknown[]) => mockRevalidateTag(...args),
}));

vi.mock("@/lib/config/cache", () => ({
  CACHE_TAGS: {
    affiliates: "affiliates",
  },
}));

vi.mock("@/lib/activity", () => ({
  logActivity: vi.fn(),
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "profiles.id",
    email: "profiles.email",
    fullName: "profiles.fullName",
  },
  affiliates: {
    id: "affiliates.id",
    userId: "affiliates.userId",
    code: "affiliates.code",
    status: "affiliates.status",
    applicationNote: "affiliates.applicationNote",
    payoutMethod: "affiliates.payoutMethod",
    payoutEmail: "affiliates.payoutEmail",
    rejectionReason: "affiliates.rejectionReason",
    commissionRate: "affiliates.commissionRate",
    approvedAt: "affiliates.approvedAt",
    createdAt: "affiliates.createdAt",
    updatedAt: "affiliates.updatedAt",
  },
  affiliatePayouts: {
    id: "affiliatePayouts.id",
    affiliateId: "affiliatePayouts.affiliateId",
    amount: "affiliatePayouts.amount",
    status: "affiliatePayouts.status",
    paymentMethod: "affiliatePayouts.paymentMethod",
    paymentDetails: "affiliatePayouts.paymentDetails",
    processedBy: "affiliatePayouts.processedBy",
    transactionId: "affiliatePayouts.transactionId",
    requestedAt: "affiliatePayouts.requestedAt",
    processedAt: "affiliatePayouts.processedAt",
    completedAt: "affiliatePayouts.completedAt",
  },
}));

vi.mock("@/lib/db", () => ({
  db: {
    update: vi.fn(() => ({
      set: vi.fn(() => ({
        where: vi.fn(() => ({
          returning: vi.fn(() => mockUpdateReturning.shift() ?? []),
        })),
      })),
    })),
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        leftJoin: vi.fn(() => ({
          leftJoin: vi.fn(() => ({
            where: vi.fn(() => ({
              orderBy: vi.fn(() => []),
            })),
          })),
        })),
        where: vi.fn(() => ({
          limit: vi.fn(() => []),
        })),
      })),
    })),
  },
}));

vi.mock("drizzle-orm", () => ({
  and: vi.fn((...args: unknown[]) => ({ op: "and", args })),
  desc: vi.fn((value: unknown) => ({ op: "desc", value })),
  eq: vi.fn((left: unknown, right: unknown) => ({ op: "eq", left, right })),
  gt: vi.fn((left: unknown, right: unknown) => ({ op: "gt", left, right })),
  lt: vi.fn((left: unknown, right: unknown) => ({ op: "lt", left, right })),
  or: vi.fn((...args: unknown[]) => ({ op: "or", args })),
}));

describe("super-admin affiliate actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateReturning.length = 0;
    mockRequireAdmin.mockResolvedValue({
      success: true,
      userId: "admin_1",
    });
  });

  it("does not mark a payout complete unless it is still pending", async () => {
    mockUpdateReturning.push([]);

    const { processAffiliatePayout } = await import(
      "@/app/actions/super-admin/affiliates"
    );
    const result = await processAffiliatePayout(
      "11111111-1111-4111-8111-111111111111",
      "tx_123",
    );

    expect(result).toEqual({
      success: false,
      error: "payoutNotProcessable",
    });
    expect(mockRevalidatePath).not.toHaveBeenCalled();
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });
});

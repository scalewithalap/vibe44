/**
 * =============================================================================
 * ACCOUNT DELETION SERVICE UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/services/account-deletion.ts — performAccountDeletion
 * with mocked Supabase Admin, Drizzle DB, and payment provider.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// Hoisted mock fns
// ---------------------------------------------------------------------------

const {
  mockFindMany,
  mockInsert,
  mockValues,
  mockDelete,
  mockDeleteWhere,
  mockStorageFrom,
  mockStorageList,
  mockStorageRemove,
  mockDeleteUser,
  mockCancelSubscription,
  mockGetPaymentProviderByType,
} = vi.hoisted(() => ({
  mockFindMany: vi.fn(),
  mockInsert: vi.fn(),
  mockValues: vi.fn(),
  mockDelete: vi.fn(),
  mockDeleteWhere: vi.fn(),
  mockStorageFrom: vi.fn(),
  mockStorageList: vi.fn(),
  mockStorageRemove: vi.fn(),
  mockDeleteUser: vi.fn(),
  mockCancelSubscription: vi.fn(),
  mockGetPaymentProviderByType: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/db", () => ({
  db: {
    query: {
      subscriptions: { findMany: mockFindMany },
    },
    insert: mockInsert,
    delete: mockDelete,
  },
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: { id: "id" },
  activityLogs: {},
  authEvents: {},
  subscriptions: {
    id: "id",
    provider: "provider",
    providerSubscriptionId: "providerSubscriptionId",
    status: "status",
    userId: "userId",
  },
  waitlistSubscribers: { email: "email" },
}));

vi.mock("drizzle-orm", () => ({
  and: vi.fn((...conditions: unknown[]) => ({ type: "and", conditions })),
  eq: vi.fn((_col: unknown, val: unknown) => ({ _col, _val: val })),
  inArray: vi.fn((col: unknown, values: unknown[]) => ({ col, values })),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServiceRoleClient: vi.fn(() => ({
    storage: {
      from: mockStorageFrom,
    },
  })),
}));

vi.mock("@/lib/config", () => ({
  config: {
    storage: {
      allowedBuckets: ["post-images", "avatars", "support-attachments"],
    },
  },
}));

vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: vi.fn(() => ({
    auth: {
      admin: { deleteUser: mockDeleteUser },
    },
  })),
}));

vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

vi.mock("@/lib/payments", () => ({
  getPaymentProviderByType: mockGetPaymentProviderByType.mockResolvedValue({
    cancelSubscription: mockCancelSubscription,
  }),
}));

// ---------------------------------------------------------------------------
// Import after mocks
// ---------------------------------------------------------------------------

import { performAccountDeletion } from "@/lib/services/account-deletion";

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("performAccountDeletion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Re-chain
    mockInsert.mockReturnValue({ values: mockValues });
    mockValues.mockResolvedValue(undefined);
    mockDelete.mockReturnValue({ where: mockDeleteWhere });
    mockDeleteWhere.mockResolvedValue(undefined);
    mockStorageFrom.mockReturnValue({
      list: mockStorageList,
      remove: mockStorageRemove,
    });
    mockStorageList.mockResolvedValue({
      data: [
        { name: "first.png", metadata: { size: 100 } },
        { name: "second.pdf", metadata: { size: 200 } },
      ],
      error: null,
    });
    mockStorageRemove.mockResolvedValue({ error: null });
    mockDeleteUser.mockResolvedValue({ error: null });
    mockCancelSubscription.mockResolvedValue(undefined);
    mockGetPaymentProviderByType.mockResolvedValue({
      cancelSubscription: mockCancelSubscription,
    });
  });

  it("should successfully delete a user with no active subscription", async () => {
    mockFindMany.mockResolvedValue([]);

    const result = await performAccountDeletion("user-1", "user@test.com");
    expect(result.success).toBe(true);
    expect(mockInsert).toHaveBeenCalled(); // Activity + retained auth audit logs
    expect(mockDelete).not.toHaveBeenCalledWith({ id: "id" });
    expect(mockDeleteUser).toHaveBeenCalledWith("user-1");
    expect(mockCancelSubscription).not.toHaveBeenCalled();
  });

  it("should write a retained auth event before deleting cascade-bound profile data", async () => {
    mockFindMany.mockResolvedValue([]);

    await performAccountDeletion("user-9", "deleted@example.com");

    expect(mockInsert).toHaveBeenCalledWith({});
    expect(mockValues).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: "account_deleted",
        severity: "warning",
        email: "deleted@example.com",
        userId: "user-9",
      }),
    );
  });

  it("should cancel active subscription before deletion", async () => {
    mockFindMany.mockResolvedValue([
      {
        id: "sub-row-1",
        provider: "stripe",
        status: "active",
        providerSubscriptionId: "sub_123",
      },
    ]);

    const result = await performAccountDeletion("user-2", "user@test.com");
    expect(result.success).toBe(true);
    expect(mockGetPaymentProviderByType).toHaveBeenCalledWith("stripe");
    expect(mockCancelSubscription).toHaveBeenCalledWith("sub_123", true);
  });

  it("should cancel every active-like external subscription before deletion", async () => {
    mockFindMany.mockResolvedValue([
      {
        id: "sub-row-1",
        provider: "stripe",
        status: "active",
        providerSubscriptionId: "sub_stripe",
      },
      {
        id: "sub-row-2",
        provider: "creem",
        status: "trialing",
        providerSubscriptionId: "sub_creem",
      },
      {
        id: "sub-row-3",
        provider: "dodo",
        status: "past_due",
        providerSubscriptionId: "sub_dodo",
      },
    ]);

    const result = await performAccountDeletion("user-2", "user@test.com");
    expect(result.success).toBe(true);
    expect(mockGetPaymentProviderByType).toHaveBeenCalledWith("stripe");
    expect(mockGetPaymentProviderByType).toHaveBeenCalledWith("creem");
    expect(mockGetPaymentProviderByType).toHaveBeenCalledWith("dodo");
    expect(mockCancelSubscription).toHaveBeenCalledWith("sub_stripe", true);
    expect(mockCancelSubscription).toHaveBeenCalledWith("sub_creem", true);
    expect(mockCancelSubscription).toHaveBeenCalledWith("sub_dodo", true);
  });

  it("should block deletion when an active subscription cannot be matched to a provider", async () => {
    mockFindMany.mockResolvedValue([
      {
        id: "sub-row-1",
        provider: "unknown-provider",
        status: "active",
        providerSubscriptionId: "sub_123",
      },
    ]);

    const result = await performAccountDeletion("user-2", "user@test.com");
    expect(result.success).toBe(false);
    expect(mockCancelSubscription).not.toHaveBeenCalled();
    expect(mockDeleteUser).not.toHaveBeenCalled();
  });

  it("should block deletion if active subscription cancellation fails", async () => {
    mockFindMany.mockResolvedValue([
      {
        id: "sub-row-1",
        provider: "stripe",
        status: "active",
        providerSubscriptionId: "sub_456",
      },
    ]);
    mockCancelSubscription.mockRejectedValue(new Error("Provider timeout"));

    const result = await performAccountDeletion("user-3", "user@test.com");
    expect(result.success).toBe(false);
    expect(result.error).toBe(
      "Could not cancel active subscription. Please contact support before deleting your account.",
    );
    expect(mockInsert).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
    expect(mockDeleteUser).not.toHaveBeenCalled();
  });

  it("should block deletion if storage cleanup fails", async () => {
    mockFindMany.mockResolvedValue([]);
    mockStorageRemove.mockRejectedValue(new Error("Storage unavailable"));

    const result = await performAccountDeletion("user-5", "user@test.com");
    expect(result.success).toBe(false);
    expect(result.error).toBe(
      "Could not remove all stored files. Please try again or contact support.",
    );
    expect(mockDeleteUser).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalledWith({ id: "id" });
  });

  it("should block deletion if auth user deletion fails", async () => {
    mockFindMany.mockResolvedValue([]);
    mockDeleteUser.mockResolvedValue({
      error: { message: "Auth service down" },
    });

    const result = await performAccountDeletion("user-6", "user@test.com");
    expect(result.success).toBe(false);
    expect(result.error).toBe(
      "Could not delete authentication record. Please try again or contact support.",
    );
    expect(mockDelete).not.toHaveBeenCalledWith({ id: "id" });
  });

  it("should return failure when a critical step throws", async () => {
    mockFindMany.mockResolvedValue([]);
    // Make profile deletion throw (critical step)
    mockDeleteWhere.mockRejectedValue(new Error("DB connection lost"));

    const result = await performAccountDeletion("user-7", "user@test.com");
    expect(result.success).toBe(false);
    expect(result.error).toBe(
      "Account deletion failed. Please try again or contact support.",
    );
  });

  it("should clean up all configured user storage folders", async () => {
    mockFindMany.mockResolvedValue([]);

    await performAccountDeletion("user-8", "user@test.com");
    expect(mockStorageFrom).toHaveBeenCalledWith("post-images");
    expect(mockStorageFrom).toHaveBeenCalledWith("avatars");
    expect(mockStorageFrom).toHaveBeenCalledWith("support-attachments");
    expect(mockStorageList).toHaveBeenCalledTimes(3);
    expect(mockStorageList).toHaveBeenCalledWith("user-8", { limit: 1000 });
    expect(mockStorageRemove).toHaveBeenCalledWith([
      "user-8/first.png",
      "user-8/second.pdf",
    ]);
  });
});

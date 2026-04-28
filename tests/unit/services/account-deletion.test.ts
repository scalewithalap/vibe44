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
  mockFindFirst,
  mockInsert,
  mockValues,
  mockDelete,
  mockDeleteWhere,
  mockStorageFrom,
  mockStorageList,
  mockStorageRemove,
  mockDeleteUser,
  mockCancelSubscription,
} = vi.hoisted(() => ({
  mockFindFirst: vi.fn(),
  mockInsert: vi.fn(),
  mockValues: vi.fn(),
  mockDelete: vi.fn(),
  mockDeleteWhere: vi.fn(),
  mockStorageFrom: vi.fn(),
  mockStorageList: vi.fn(),
  mockStorageRemove: vi.fn(),
  mockDeleteUser: vi.fn(),
  mockCancelSubscription: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/db", () => ({
  db: {
    query: {
      subscriptions: { findFirst: mockFindFirst },
    },
    insert: mockInsert,
    delete: mockDelete,
  },
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: { id: "id" },
  activityLogs: {},
  authEvents: {},
  subscriptions: { userId: "userId" },
  waitlistSubscribers: { email: "email" },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((_col: unknown, val: unknown) => ({ _col, _val: val })),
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
  getPaymentProvider: vi.fn().mockResolvedValue({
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
  });

  it("should successfully delete a user with no active subscription", async () => {
    mockFindFirst.mockResolvedValue(null);

    const result = await performAccountDeletion("user-1", "user@test.com");
    expect(result.success).toBe(true);
    expect(mockInsert).toHaveBeenCalled(); // Activity + retained auth audit logs
    expect(mockDelete).not.toHaveBeenCalledWith({ id: "id" });
    expect(mockDeleteUser).toHaveBeenCalledWith("user-1");
    expect(mockCancelSubscription).not.toHaveBeenCalled();
  });

  it("should write a retained auth event before deleting cascade-bound profile data", async () => {
    mockFindFirst.mockResolvedValue(null);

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
    mockFindFirst.mockResolvedValue({
      status: "active",
      providerSubscriptionId: "sub_123",
    });

    const result = await performAccountDeletion("user-2", "user@test.com");
    expect(result.success).toBe(true);
    expect(mockCancelSubscription).toHaveBeenCalledWith("sub_123", true);
  });

  it("should block deletion if active subscription cancellation fails", async () => {
    mockFindFirst.mockResolvedValue({
      status: "active",
      providerSubscriptionId: "sub_456",
    });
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

  it("should skip subscription cancellation when status is not active", async () => {
    mockFindFirst.mockResolvedValue({
      status: "canceled",
      providerSubscriptionId: "sub_789",
    });

    const result = await performAccountDeletion("user-4", "user@test.com");
    expect(result.success).toBe(true);
    expect(mockCancelSubscription).not.toHaveBeenCalled();
  });

  it("should block deletion if storage cleanup fails", async () => {
    mockFindFirst.mockResolvedValue(null);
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
    mockFindFirst.mockResolvedValue(null);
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
    mockFindFirst.mockResolvedValue(null);
    // Make profile deletion throw (critical step)
    mockDeleteWhere.mockRejectedValue(new Error("DB connection lost"));

    const result = await performAccountDeletion("user-7", "user@test.com");
    expect(result.success).toBe(false);
    expect(result.error).toBe("DB connection lost");
  });

  it("should clean up all configured user storage folders", async () => {
    mockFindFirst.mockResolvedValue(null);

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

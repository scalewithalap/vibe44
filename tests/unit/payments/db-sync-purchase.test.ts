/**
 * =============================================================================
 * DB SYNC (PURCHASE & SUBSCRIPTION) UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/payments/db-sync.ts exported functions.
 * Mocks DB and config.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

// Mock DB query + insert/update/select
const mockFindFirst = vi.fn();
const mockProfilesFindFirst = vi.fn();
const mockDbInsert = vi.fn();
const mockDbUpdate = vi.fn();
const mockDbSelect = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    query: {
      subscriptions: {
        findFirst: (...args: unknown[]) => mockFindFirst(...args),
      },
      webhookLogs: {
        findFirst: (...args: unknown[]) => mockFindFirst(...args),
      },
      profiles: {
        findFirst: (...args: unknown[]) => mockProfilesFindFirst(...args),
      },
    },
    insert: (...args: unknown[]) => mockDbInsert(...args),
    update: (...args: unknown[]) => mockDbUpdate(...args),
    select: (...args: unknown[]) => mockDbSelect(...args),
  },
}));

// Mock schema
vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "id",
    customerId: "customerId",
    subscriptionTier: "subscriptionTier",
    subscriptionStatus: "subscriptionStatus",
    subscriptionId: "subscriptionId",
  },
  subscriptions: {
    id: "id",
    providerSubscriptionId: "providerSubscriptionId",
    provider: "provider",
    userId: "userId",
  },
  webhookLogs: { provider: "provider", eventId: "eventId" },
  purchases: {},
  organizations: {},
}));

// Mock drizzle-orm
vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
  and: vi.fn((...args: unknown[]) => ({ type: "and", args })),
}));

// Mock config
vi.mock("@/lib/config", () => ({
  IMPERSONATION_MAX_AGE_SECONDS: 3600,
  PRICING_TIERS: {
    free: { stripe: {} },
    starter: {
      stripe: {
        monthlyPriceId: "price_starter_monthly",
        yearlyPriceId: "price_starter_yearly",
      },
    },
    pro: {
      stripe: {
        monthlyPriceId: "price_pro_monthly",
        yearlyPriceId: "price_pro_yearly",
      },
    },
  },
}));

// =============================================================================
// HELPER: default update mock chain
// =============================================================================

function setupUpdateMock() {
  const mockWhere = vi.fn().mockResolvedValue([]);
  const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
  mockDbUpdate.mockReturnValue({ set: mockSet });
  return { mockSet, mockWhere };
}

// =============================================================================
// TESTS
// =============================================================================

describe("DB Sync Utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // syncSubscriptionToDb
  // ---------------------------------------------------------------------------

  describe("syncSubscriptionToDb", () => {
    it("should create a new subscription when none exists", async () => {
      mockFindFirst.mockResolvedValue(null);

      const mockValues = vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([{ id: "sub_db_1" }]),
      });
      mockDbInsert.mockReturnValue({ values: mockValues });

      // Also mock the update chain for updateProfileSubscription
      setupUpdateMock();

      const { syncSubscriptionToDb } = await import("@/lib/payments/db-sync");

      await syncSubscriptionToDb({
        userId: "user_123",
        provider: "stripe",
        subscriptionId: "sub_stripe_123",
        customerId: "cus_123",
        status: "active",
        priceId: "price_pro_monthly",
      });

      expect(mockDbInsert).toHaveBeenCalled();
      expect(mockValues).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user_123",
          provider: "stripe",
          providerSubscriptionId: "sub_stripe_123",
          status: "active",
        }),
      );
    });

    it("should update existing subscription when found", async () => {
      mockFindFirst.mockResolvedValue({ id: "existing_sub_id" });

      const { mockSet } = setupUpdateMock();

      const { syncSubscriptionToDb } = await import("@/lib/payments/db-sync");

      await syncSubscriptionToDb({
        userId: "user_123",
        provider: "stripe",
        subscriptionId: "sub_stripe_123",
        customerId: "cus_123",
        status: "active",
        priceId: "price_pro_monthly",
      });

      expect(mockDbUpdate).toHaveBeenCalled();
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "active",
        }),
      );
    });
  });

  // ---------------------------------------------------------------------------
  // cancelSubscriptionInDb
  // ---------------------------------------------------------------------------

  describe("cancelSubscriptionInDb", () => {
    it("should mark subscription as canceled immediately", async () => {
      const { mockSet } = setupUpdateMock();

      const { cancelSubscriptionInDb } = await import("@/lib/payments/db-sync");

      await cancelSubscriptionInDb("sub_123", "stripe", true);

      expect(mockDbUpdate).toHaveBeenCalled();
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "canceled",
          cancelAtPeriodEnd: false,
        }),
      );
    });

    it("should set cancelAtPeriodEnd for non-immediate cancellation", async () => {
      const { mockSet } = setupUpdateMock();

      const { cancelSubscriptionInDb } = await import("@/lib/payments/db-sync");

      await cancelSubscriptionInDb("sub_123", "stripe", false);

      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          cancelAtPeriodEnd: true,
        }),
      );
    });
  });

  // ---------------------------------------------------------------------------
  // saveCustomerId
  // ---------------------------------------------------------------------------

  describe("saveCustomerId", () => {
    it("should update profile with customer ID", async () => {
      const { mockSet } = setupUpdateMock();

      const { saveCustomerId } = await import("@/lib/payments/db-sync");

      await saveCustomerId("user_123", "cus_stripe_456");

      expect(mockDbUpdate).toHaveBeenCalled();
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          customerId: "cus_stripe_456",
        }),
      );
    });
  });

  // ---------------------------------------------------------------------------
  // isWebhookEventProcessed
  // ---------------------------------------------------------------------------

  describe("isWebhookEventProcessed", () => {
    it("should return true for already processed events", async () => {
      mockFindFirst.mockResolvedValue({ id: "log_123", status: "success" });

      const { isWebhookEventProcessed } =
        await import("@/lib/payments/db-sync");
      const result = await isWebhookEventProcessed("stripe", "evt_123");

      expect(result).toBe(true);
    });

    it("should return false for new events", async () => {
      mockFindFirst.mockResolvedValue(null);

      const { isWebhookEventProcessed } =
        await import("@/lib/payments/db-sync");
      const result = await isWebhookEventProcessed("stripe", "evt_new");

      expect(result).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // getCustomerIdByUserId
  // ---------------------------------------------------------------------------

  describe("getCustomerIdByUserId", () => {
    it("should return customer ID when found", async () => {
      mockProfilesFindFirst.mockResolvedValue({ customerId: "cus_123" });

      const { getCustomerIdByUserId } = await import("@/lib/payments/db-sync");
      const result = await getCustomerIdByUserId("user_123");

      expect(result).toBe("cus_123");
    });

    it("should return null when not found", async () => {
      mockProfilesFindFirst.mockResolvedValue(null);

      const { getCustomerIdByUserId } = await import("@/lib/payments/db-sync");
      const result = await getCustomerIdByUserId("user_unknown");

      expect(result).toBeNull();
    });
  });
});

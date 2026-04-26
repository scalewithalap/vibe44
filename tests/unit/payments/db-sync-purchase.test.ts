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

const mockRevalidateTag = vi.fn();
vi.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => mockRevalidateTag(...args),
}));

vi.mock("@/lib/config/cache", () => ({
  CACHE_TAGS: {
    billing: "billing",
    dashboard: "dashboard",
    user: "user",
  },
}));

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
    status: "status",
    priceId: "priceId",
  },
  webhookLogs: {
    id: "id",
    provider: "provider",
    eventId: "eventId",
    eventType: "eventType",
    payload: "payload",
    status: "status",
    attempts: "attempts",
    errorMessage: "errorMessage",
    lastAttemptAt: "lastAttemptAt",
  },
  purchases: {
    tierGranted: "tierGranted",
    userId: "userId",
    status: "status",
    productId: "productId",
    purchasedAt: "purchasedAt",
  },
  organizations: {},
}));

// Mock drizzle-orm
vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
  and: vi.fn((...args: unknown[]) => ({ type: "and", args })),
  ne: vi.fn((...args: unknown[]) => ({ type: "ne", args })),
  inArray: vi.fn((...args: unknown[]) => ({ type: "inArray", args })),
  desc: vi.fn((...args: unknown[]) => ({ type: "desc", args })),
  isNull: vi.fn((...args: unknown[]) => ({ type: "isNull", args })),
  sql: vi.fn((strings: TemplateStringsArray, ...values: unknown[]) => ({
    type: "sql",
    strings,
    values,
  })),
}));

// Mock config
vi.mock("@/lib/config", () => ({
  IMPERSONATION_MAX_AGE_SECONDS: 3600,
  config: { app: { url: "https://test.com" } },
  getDefaultTierId: vi.fn(() => "free"),
  isDevMode: vi.fn(() => false),
  isOrganizationsEnabled: vi.fn(() => false),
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

vi.mock("@/lib/config/pricing", () => ({
  getTierRank: vi.fn((tierId: string) => {
    const ranks: Record<string, number> = { free: 0, starter: 1, pro: 2 };
    return ranks[tierId] ?? 0;
  }),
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

function setupEntitlementSelectMocks() {
  const whereResult = {
    orderBy: vi.fn().mockReturnValue({
      limit: vi.fn().mockResolvedValue([]),
    }),
    then: (resolve: (value: unknown[]) => void) => resolve([]),
  };
  mockDbSelect.mockReturnValue({
    from: vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue(whereResult),
    }),
  });
}

// =============================================================================
// TESTS
// =============================================================================

describe("DB Sync Utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    setupEntitlementSelectMocks();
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

    it("should invalidate billing caches after syncing a subscription", async () => {
      mockFindFirst.mockResolvedValue({ id: "existing_sub_id" });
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

      expect(mockRevalidateTag).toHaveBeenCalledWith("billing", "max");
      expect(mockRevalidateTag).toHaveBeenCalledWith("dashboard", "max");
      expect(mockRevalidateTag).toHaveBeenCalledWith("user", "max");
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

    it("should skip actively processing duplicate events", async () => {
      mockFindFirst.mockResolvedValue({
        id: "log_processing",
        status: "processing",
        lastAttemptAt: new Date(),
      });

      const { isWebhookEventProcessed } =
        await import("@/lib/payments/db-sync");
      const result = await isWebhookEventProcessed("stripe", "evt_processing");

      expect(result).toBe(true);
    });

    it("should allow stale processing events to be retried", async () => {
      mockFindFirst.mockResolvedValue({
        id: "log_stale",
        status: "processing",
        lastAttemptAt: new Date(Date.now() - 6 * 60 * 1000),
      });

      const { isWebhookEventProcessed } =
        await import("@/lib/payments/db-sync");
      const result = await isWebhookEventProcessed("stripe", "evt_stale");

      expect(result).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // logWebhookEventStart
  // ---------------------------------------------------------------------------

  describe("logWebhookEventStart", () => {
    it("should reuse retryable webhook rows instead of insert-only failure", async () => {
      const returning = vi.fn().mockResolvedValue([{ id: "log_retry" }]);
      const onConflictDoUpdate = vi.fn().mockReturnValue({ returning });
      const values = vi.fn().mockReturnValue({ onConflictDoUpdate });
      mockDbInsert.mockReturnValue({ values });

      const { logWebhookEventStart } =
        await import("@/lib/payments/db-sync");
      const result = await logWebhookEventStart({
        provider: "stripe",
        eventId: "evt_retry",
        eventType: "checkout.session.completed",
        payload: "{}",
      });

      expect(result).toBe("log_retry");
      expect(onConflictDoUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          target: ["provider", "eventId"],
          targetWhere: expect.objectContaining({ type: "sql" }),
          set: expect.objectContaining({
            eventType: "checkout.session.completed",
            payload: "{}",
            status: "processing",
            errorMessage: null,
            attempts: expect.objectContaining({ type: "sql" }),
            lastAttemptAt: expect.any(Date),
          }),
          setWhere: expect.objectContaining({ type: "sql" }),
        }),
      );
      expect(returning).toHaveBeenCalledWith({ id: "id" });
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

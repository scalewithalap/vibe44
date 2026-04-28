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
const mockPurchasesFindFirst = vi.fn();
const mockDbInsert = vi.fn();
const mockDbUpdate = vi.fn();
const mockDbSelect = vi.fn();
const mockCreateUser = vi.fn();
const mockGenerateLink = vi.fn();
const mockSendPasswordResetEmail = vi.fn();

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
      purchases: {
        findFirst: (...args: unknown[]) => mockPurchasesFindFirst(...args),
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
    email: "email",
    fullName: "fullName",
    customerId: "customerId",
    subscriptionTier: "subscriptionTier",
    subscriptionStatus: "subscriptionStatus",
    subscriptionId: "subscriptionId",
    role: "role",
    updatedAt: "updatedAt",
  },
  subscriptions: {
    id: "id",
    providerSubscriptionId: "providerSubscriptionId",
    providerCustomerId: "providerCustomerId",
    provider: "provider",
    userId: "userId",
    status: "status",
    priceId: "priceId",
    currentPeriodStart: "currentPeriodStart",
    currentPeriodEnd: "currentPeriodEnd",
    cancelAtPeriodEnd: "cancelAtPeriodEnd",
    trialStart: "trialStart",
    trialEnd: "trialEnd",
    updatedAt: "updatedAt",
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
    id: "id",
    provider: "provider",
    providerPaymentId: "providerPaymentId",
    providerCustomerId: "providerCustomerId",
    tierGranted: "tierGranted",
    userId: "userId",
    amount: "amount",
    currency: "currency",
    productName: "productName",
    referralId: "referralId",
    status: "status",
    productId: "productId",
    buyerEmail: "buyerEmail",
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

vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: vi.fn(() => ({
    auth: {
      admin: {
        createUser: (...args: unknown[]) => mockCreateUser(...args),
        generateLink: (...args: unknown[]) => mockGenerateLink(...args),
      },
    },
  })),
}));

vi.mock("@/lib/email", () => ({
  sendPasswordResetEmail: (...args: unknown[]) =>
    mockSendPasswordResetEmail(...args),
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

function setupSelectLimitResult(result: unknown[]) {
  const limit = vi.fn().mockResolvedValue(result);
  const where = vi.fn().mockReturnValue({ limit });
  const from = vi.fn().mockReturnValue({ where });
  mockDbSelect.mockReturnValue({ from });
  return { from, where, limit };
}

// =============================================================================
// TESTS
// =============================================================================

describe("DB Sync Utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    mockFindFirst.mockReset();
    mockProfilesFindFirst.mockReset();
    mockPurchasesFindFirst.mockReset();
    mockDbInsert.mockReset();
    mockDbUpdate.mockReset();
    mockDbSelect.mockReset();
    setupEntitlementSelectMocks();
    mockFindFirst.mockResolvedValue(null);
    mockProfilesFindFirst.mockResolvedValue(null);
    mockPurchasesFindFirst.mockResolvedValue(null);
    mockCreateUser.mockResolvedValue({
      data: { user: { id: "created_user" } },
      error: null,
    });
    mockGenerateLink.mockResolvedValue({
      data: {
        properties: {
          action_link: "https://test.com/auth/callback?token=guest",
        },
      },
      error: null,
    });
    mockSendPasswordResetEmail.mockResolvedValue(undefined);
  });

  // ---------------------------------------------------------------------------
  // syncSubscriptionToDb
  // ---------------------------------------------------------------------------

  describe("syncSubscriptionToDb", () => {
    it("should upsert a subscription by provider and provider subscription ID", async () => {
      const mockReturning = vi.fn().mockResolvedValue([{ id: "sub_db_1" }]);
      const mockOnConflictDoUpdate = vi.fn().mockReturnValue({
        returning: mockReturning,
      });
      const mockValues = vi.fn().mockReturnValue({
        onConflictDoUpdate: mockOnConflictDoUpdate,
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
      expect(mockOnConflictDoUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          target: ["provider", "providerSubscriptionId"],
          set: expect.objectContaining({
            userId: "user_123",
            providerCustomerId: "cus_123",
            status: "active",
            priceId: "price_pro_monthly",
            updatedAt: expect.any(Date),
          }),
        }),
      );
      expect(mockReturning).toHaveBeenCalledWith({ id: "id" });
    });

    it("should rely on database conflict handling instead of read-before-insert", async () => {
      const mockReturning = vi.fn().mockResolvedValue([{ id: "sub_db_1" }]);
      const mockOnConflictDoUpdate = vi.fn().mockReturnValue({
        returning: mockReturning,
      });
      const mockValues = vi.fn().mockReturnValue({
        onConflictDoUpdate: mockOnConflictDoUpdate,
      });
      mockDbInsert.mockReturnValue({ values: mockValues });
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

      expect(mockFindFirst).not.toHaveBeenCalled();
      expect(mockOnConflictDoUpdate).toHaveBeenCalled();
    });

    it("should invalidate billing caches after syncing a subscription", async () => {
      const mockReturning = vi.fn().mockResolvedValue([{ id: "sub_db_1" }]);
      const mockOnConflictDoUpdate = vi.fn().mockReturnValue({
        returning: mockReturning,
      });
      const mockValues = vi.fn().mockReturnValue({
        onConflictDoUpdate: mockOnConflictDoUpdate,
      });
      mockDbInsert.mockReturnValue({ values: mockValues });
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
  // savePurchase
  // ---------------------------------------------------------------------------

  describe("savePurchase", () => {
    it("should use provider payment uniqueness as an idempotency boundary", async () => {
      const returning = vi.fn().mockResolvedValue([{ id: "purchase_123" }]);
      const onConflictDoNothing = vi.fn().mockReturnValue({ returning });
      const values = vi.fn().mockReturnValue({ onConflictDoNothing });
      mockDbInsert.mockReturnValue({ values });

      const { savePurchase } = await import("@/lib/payments/db-sync");

      const result = await savePurchase({
        userId: "user_123",
        provider: "stripe",
        providerPaymentId: "pay_123",
        providerCustomerId: "cus_123",
        tierGranted: "pro",
        amount: 9900,
        currency: "usd",
        productName: "Pro Lifetime",
      });

      expect(result).toBe("purchase_123");
      expect(onConflictDoNothing).toHaveBeenCalledWith(
        expect.objectContaining({
          target: ["provider", "providerPaymentId"],
        }),
      );
      expect(returning).toHaveBeenCalledWith({ id: "id" });
    });

    it("should return the existing purchase ID when a duplicate provider payment is replayed", async () => {
      const returning = vi.fn().mockResolvedValue([]);
      const onConflictDoNothing = vi.fn().mockReturnValue({ returning });
      const values = vi.fn().mockReturnValue({ onConflictDoNothing });
      mockDbInsert.mockReturnValue({ values });
      mockPurchasesFindFirst.mockResolvedValue({ id: "existing_purchase" });

      const { savePurchase } = await import("@/lib/payments/db-sync");

      const result = await savePurchase({
        userId: "user_123",
        provider: "stripe",
        providerPaymentId: "pay_123",
        providerCustomerId: "cus_123",
        tierGranted: "pro",
        amount: 9900,
        currency: "usd",
        productName: "Pro Lifetime",
      });

      expect(result).toBe("existing_purchase");
      expect(mockPurchasesFindFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          columns: { id: true },
        }),
      );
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

  // ---------------------------------------------------------------------------
  // resolveCheckoutUserId
  // ---------------------------------------------------------------------------

  describe("resolveCheckoutUserId", () => {
    it("returns authenticated checkout metadata without provisioning", async () => {
      const { resolveCheckoutUserId } =
        await import("@/lib/payments/db-sync");

      const result = await resolveCheckoutUserId({
        userId: "user_123",
        metadata: { guestCheckout: "subscription", guestEmail: "guest@test.com" },
      });

      expect(result).toBe("user_123");
      expect(mockCreateUser).not.toHaveBeenCalled();
    });

    it("links a verified guest subscription webhook to an existing profile", async () => {
      setupSelectLimitResult([{ id: "existing_user", email: "guest@test.com" }]);
      setupUpdateMock();

      const { resolveCheckoutUserId } =
        await import("@/lib/payments/db-sync");

      const result = await resolveCheckoutUserId({
        customerId: "cus_guest",
        metadata: {
          guestCheckout: "subscription",
          guestEmail: "Guest@Test.com",
        },
        allowGuestProvisioning: true,
      });

      expect(result).toBe("existing_user");
      expect(mockCreateUser).not.toHaveBeenCalled();
      expect(mockDbUpdate).toHaveBeenCalled();
    });

    it("creates a local user only from verified guest subscription webhooks", async () => {
      setupSelectLimitResult([]);
      setupUpdateMock();
      const values = vi.fn().mockResolvedValue([]);
      mockDbInsert.mockReturnValue({ values });

      const { resolveCheckoutUserId } =
        await import("@/lib/payments/db-sync");

      const result = await resolveCheckoutUserId({
        customerId: "cus_new",
        metadata: {
          guestCheckout: "subscription",
          guestEmail: "new@test.com",
          guestName: "New Guest",
        },
        allowGuestProvisioning: true,
      });

      expect(result).toBe("created_user");
      expect(mockCreateUser).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "new@test.com",
          email_confirm: true,
        }),
      );
      expect(values).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "created_user",
          email: "new@test.com",
          fullName: "New Guest",
          role: "user",
        }),
      );
      expect(mockSendPasswordResetEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: "new@test.com",
          resetUrl: "https://test.com/auth/callback?token=guest",
        }),
      );
    });

    it("does not provision local users for guest product checkout metadata", async () => {
      const { resolveCheckoutUserId } =
        await import("@/lib/payments/db-sync");

      const result = await resolveCheckoutUserId({
        customerId: "cus_product",
        metadata: {
          guestCheckout: "product",
          guestEmail: "buyer@test.com",
        },
        allowGuestProvisioning: true,
      });

      expect(result).toBeUndefined();
      expect(mockCreateUser).not.toHaveBeenCalled();
      expect(mockSendPasswordResetEmail).not.toHaveBeenCalled();
    });
  });
});

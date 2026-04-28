/**
 * Dodo Payments Webhook Handler Tests
 *
 * Tests for DodoProvider webhook handling, including:
 * - Signature verification
 * - Event routing for subscription lifecycle events
 * - Idempotency (duplicate event prevention)
 * - Payment event handling
 * - Unknown event graceful pass-through
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// MOCKS
// ---------------------------------------------------------------------------

const mockUnwrap = vi.fn();

vi.mock("dodopayments", () => ({
  default: class MockDodoPayments {
    webhooks = { unwrap: mockUnwrap };
    subscriptions = {
      retrieve: vi.fn().mockResolvedValue({
        subscription_id: "sub_123",
        status: "active",
        product_id: "pdt_test",
        customer: { customer_id: "cus_123" },
      }),
      update: vi.fn(),
    };
    checkoutSessions = { create: vi.fn() };
    customers = {
      list: vi.fn().mockReturnValue({
        [Symbol.asyncIterator]: () => ({
          next: () => Promise.resolve({ done: true, value: undefined }),
        }),
      }),
      create: vi.fn().mockResolvedValue({ customer_id: "cus_new" }),
      customerPortal: {
        create: vi
          .fn()
          .mockResolvedValue({ link: "https://portal.example.com" }),
      },
    };
  },
}));

const mockSyncSubscriptionToDb = vi.fn().mockResolvedValue(undefined);
const mockUpdateProfileSubscription = vi.fn().mockResolvedValue(undefined);
const mockIsWebhookEventProcessed = vi.fn().mockResolvedValue(false);
const mockLogWebhookEventStart = vi.fn().mockResolvedValue("log_123");
const mockLogWebhookEventComplete = vi.fn().mockResolvedValue(undefined);
const mockGetUserIdByCustomerId = vi.fn().mockResolvedValue(null);

vi.mock("@/lib/payments/db-sync", () => ({
  syncSubscriptionToDb: (...args: unknown[]) =>
    mockSyncSubscriptionToDb(...args),
  updateProfileSubscription: (...args: unknown[]) =>
    mockUpdateProfileSubscription(...args),
  isWebhookEventProcessed: (...args: unknown[]) =>
    mockIsWebhookEventProcessed(...args),
  logWebhookEventStart: (...args: unknown[]) =>
    mockLogWebhookEventStart(...args),
  logWebhookEventComplete: (...args: unknown[]) =>
    mockLogWebhookEventComplete(...args),
  getUserIdByCustomerId: (...args: unknown[]) =>
    mockGetUserIdByCustomerId(...args),
  getCustomerIdByUserId: vi.fn().mockResolvedValue(null),
  savePurchase: vi.fn().mockResolvedValue(undefined),
  convertAffiliateReferral: vi.fn().mockResolvedValue(undefined),
  saveCustomerId: vi.fn().mockResolvedValue(undefined),
  resolveCheckoutUserId: vi.fn(async (params: { userId?: string }) =>
    params.userId ?? "user_789",
  ),
}));

vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

vi.mock("@/lib/system/logger", () => ({
  log: {
    debug: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

vi.mock("@/lib/config", () => ({
  IMPERSONATION_MAX_AGE_SECONDS: 3600,
  PRICING_TIERS: {
    free: {
      id: "free",
      name: "Free",
      dodo: {},
    },
    starter: {
      id: "starter",
      name: "Starter",
      dodo: {
        monthlyProductId: "pdt_starter_monthly",
        yearlyProductId: "pdt_starter_yearly",
        lifetimeProductId: "pdt_starter_lifetime",
      },
    },
    pro: {
      id: "pro",
      name: "Pro",
      dodo: {
        monthlyProductId: "pdt_pro_monthly",
        yearlyProductId: "pdt_pro_yearly",
        lifetimeProductId: "pdt_pro_lifetime",
      },
    },
  },
}));

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

function createWebhookPayload(
  type: string,
  data: Record<string, unknown> = {},
) {
  return JSON.stringify({
    type,
    webhook_id: `wh_${Date.now()}`,
    webhook_timestamp: new Date().toISOString(),
    data: {
      subscription_id: "sub_123",
      customer_id: "cus_456",
      product_id: "pdt_starter_monthly",
      current_period_start: "2024-01-01T00:00:00Z",
      current_period_end: "2024-02-01T00:00:00Z",
      metadata: { userId: "user_789" },
      ...data,
    },
  });
}

// ---------------------------------------------------------------------------
// TESTS
// ---------------------------------------------------------------------------

describe("DodoProvider Webhook Handling", () => {
  let DodoProvider: new () => {
    handleWebhook: (
      payload: string,
      signature: string,
    ) => Promise<{
      success: boolean;
      eventType?: string;
      error?: string;
      customerId?: string;
    }>;
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    // Set required env vars (vi.stubEnv prevents leakage across test files)
    vi.stubEnv("DODO_API_KEY", "test_api_key");
    vi.stubEnv("DODO_WEBHOOK_SECRET", "test_webhook_key");
    vi.stubEnv("DODO_ENVIRONMENT", "test_mode");

    // Default: signature verification succeeds
    mockUnwrap.mockReturnValue(undefined);

    // Default: event not yet processed
    mockIsWebhookEventProcessed.mockResolvedValue(false);

    // Import fresh provider
    const mod = await import("@/lib/payments/providers/dodo");
    DodoProvider = mod.DodoProvider;
  });

  // -------------------------------------------------------------------------
  // SIGNATURE VERIFICATION
  // -------------------------------------------------------------------------

  describe("Signature Verification", () => {
    it("should reject webhooks with invalid signatures", async () => {
      mockUnwrap.mockImplementation(() => {
        throw new Error("Invalid signature");
      });

      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.active");
      const result = await provider.handleWebhook(payload, "invalid_sig");

      expect(result.success).toBe(false);
      expect(result.error).toContain("Invalid signature");
    });

    it("should fail when DODO_WEBHOOK_SECRET is missing", async () => {
      vi.stubEnv("DODO_WEBHOOK_SECRET", "");

      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.active");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(false);
      expect(result.error).toContain("DODO_WEBHOOK_SECRET");
    });
  });

  // -------------------------------------------------------------------------
  // IDEMPOTENCY
  // -------------------------------------------------------------------------

  describe("Idempotency", () => {
    it("should skip already-processed events", async () => {
      mockIsWebhookEventProcessed.mockResolvedValue(true);

      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.active");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.created");
      expect(mockSyncSubscriptionToDb).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // SUBSCRIPTION.ACTIVE → subscription.created
  // -------------------------------------------------------------------------

  describe("subscription.active", () => {
    it("should sync subscription and update profile", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.active", {
        product_id: "pdt_starter_monthly",
      });
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.created");
      expect(mockSyncSubscriptionToDb).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: "dodo",
          subscriptionId: "sub_123",
          customerId: "cus_456",
          status: "active",
          priceId: "pdt_starter_monthly",
        }),
      );
      expect(mockUpdateProfileSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user_789",
          subscriptionTier: "starter",
          subscriptionId: "sub_123",
          customerId: "cus_456",
          subscriptionStatus: "active",
        }),
      );
    });

    it("should resolve pro tier from product ID", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.active", {
        product_id: "pdt_pro_yearly",
      });
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(mockUpdateProfileSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          subscriptionTier: "pro",
        }),
      );
    });
  });

  // -------------------------------------------------------------------------
  // SUBSCRIPTION.RENEWED → subscription.updated
  // -------------------------------------------------------------------------

  describe("subscription.renewed", () => {
    it("should sync subscription with active status", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.renewed");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.updated");
      expect(mockSyncSubscriptionToDb).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "active",
        }),
      );
    });
  });

  // -------------------------------------------------------------------------
  // SUBSCRIPTION.CANCELLED → subscription.deleted
  // -------------------------------------------------------------------------

  describe("subscription.cancelled", () => {
    it("should sync cancellation and downgrade to free tier", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.cancelled");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.deleted");
      expect(mockSyncSubscriptionToDb).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "canceled",
        }),
      );
      expect(mockUpdateProfileSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user_789",
          subscriptionTier: "free",
          subscriptionStatus: "canceled",
        }),
      );
    });
  });

  // -------------------------------------------------------------------------
  // SUBSCRIPTION.FAILED → subscription.deleted
  // -------------------------------------------------------------------------

  describe("subscription.failed", () => {
    it("should treat failed as deleted", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.failed");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.deleted");
      expect(mockUpdateProfileSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          subscriptionTier: "free",
          subscriptionStatus: "canceled",
        }),
      );
    });
  });

  // -------------------------------------------------------------------------
  // SUBSCRIPTION.EXPIRED → subscription.deleted
  // -------------------------------------------------------------------------

  describe("subscription.expired", () => {
    it("should treat expired as deleted", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.expired");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.deleted");
      expect(mockUpdateProfileSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          subscriptionTier: "free",
          subscriptionStatus: "canceled",
        }),
      );
    });
  });

  // -------------------------------------------------------------------------
  // SUBSCRIPTION.ON_HOLD → subscription.updated
  // -------------------------------------------------------------------------

  describe("subscription.on_hold", () => {
    it("should sync subscription with paused status", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.on_hold");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.updated");
      expect(mockSyncSubscriptionToDb).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "paused",
        }),
      );
    });
  });

  // -------------------------------------------------------------------------
  // PAYMENT EVENTS → invoice.paid / invoice.failed
  // -------------------------------------------------------------------------

  describe("payment.succeeded", () => {
    it("should return invoice.paid event type", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("payment.succeeded", {
        payment_id: "pay_123",
        amount: 2900,
        currency: "USD",
      });
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("invoice.paid");
      expect(result.customerId).toBe("cus_456");
    });
  });

  describe("payment.failed", () => {
    it("should return invoice.failed event type", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("payment.failed", {
        payment_id: "pay_456",
        failure_reason: "insufficient_funds",
      });
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("invoice.failed");
      expect(result.customerId).toBe("cus_456");
    });
  });

  // -------------------------------------------------------------------------
  // UNKNOWN EVENTS
  // -------------------------------------------------------------------------

  describe("Unknown events", () => {
    it("should gracefully handle unknown event types", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("some.unknown.event");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBeUndefined();
    });
  });

  // -------------------------------------------------------------------------
  // WEBHOOK LOGGING
  // -------------------------------------------------------------------------

  describe("Webhook logging", () => {
    it("should log webhook start and completion", async () => {
      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.active");
      await provider.handleWebhook(payload, "valid_sig");

      expect(mockLogWebhookEventStart).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: "dodo",
          eventType: "subscription.active",
        }),
      );
      expect(mockLogWebhookEventComplete).toHaveBeenCalledWith(
        "log_123",
        true,
        undefined,
        expect.any(Number),
      );
    });

    it("should log webhook failure on error", async () => {
      mockSyncSubscriptionToDb.mockRejectedValueOnce(
        new Error("DB write failed"),
      );

      const provider = new DodoProvider();
      const payload = createWebhookPayload("subscription.active");
      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(false);
      expect(result.error).toContain("DB write failed");
      expect(mockLogWebhookEventComplete).toHaveBeenCalledWith(
        "log_123",
        false,
        "DB write failed",
        expect.any(Number),
      );
    });
  });
});

/**
 * =============================================================================
 * LEMON SQUEEZY WEBHOOK UNIT TESTS
 * =============================================================================
 *
 * Tests for Lemon Squeezy payment provider webhook handling.
 * Verifies HMAC signature validation and event routing.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { createHmac } from "crypto";

// =============================================================================
// TEST UTILITIES
// =============================================================================

const WEBHOOK_SECRET = "whsec_test_lemon_secret";

/**
 * Generate a valid HMAC signature for a payload.
 */
function generateSignature(
  payload: string,
  secret: string = WEBHOOK_SECRET,
): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

// =============================================================================
// MOCK SETUP
// =============================================================================

// Mock environment
vi.stubEnv("LEMONSQUEEZY_API_KEY", "test_lemon_key");
vi.stubEnv("LEMONSQUEEZY_WEBHOOK_SECRET", WEBHOOK_SECRET);
vi.stubEnv("LEMONSQUEEZY_STORE_ID", "store_123");

// Mock the Lemon Squeezy SDK
vi.mock("@lemonsqueezy/lemonsqueezy.js", () => ({
  lemonSqueezySetup: vi.fn(),
  createCheckout: vi.fn().mockResolvedValue({
    data: {
      data: {
        attributes: {
          url: "https://checkout.lemonsqueezy.com/checkout_123",
        },
      },
    },
  }),
  getSubscription: vi.fn().mockResolvedValue({
    data: {
      data: {
        id: "sub_123",
        attributes: {
          status: "active",
          customer_id: 123,
          variant_id: 456,
          renews_at: "2026-02-01T00:00:00Z",
          ends_at: null,
          urls: {
            customer_portal: "https://portal.lemonsqueezy.com/portal_123",
          },
        },
      },
    },
  }),
  cancelSubscription: vi.fn().mockResolvedValue({ data: {} }),
  getCustomer: vi.fn().mockResolvedValue({
    data: {
      data: {
        id: "123",
        attributes: {
          email: "test@example.com",
        },
      },
    },
  }),
  listCustomers: vi.fn().mockResolvedValue({
    data: { data: [] },
  }),
}));

// Mock database sync functions
vi.mock("@/lib/payments/db-sync", () => ({
  syncSubscriptionToDb: vi.fn().mockResolvedValue(undefined),
  getCustomerIdByUserId: vi.fn().mockResolvedValue(null),
  saveCustomerId: vi.fn().mockResolvedValue(undefined),
  getUserIdByCustomerId: vi.fn().mockResolvedValue("user_123"),
  isWebhookEventProcessed: vi.fn().mockResolvedValue(false),
  logWebhookEventStart: vi.fn().mockResolvedValue("log_ls_123"),
  logWebhookEventComplete: vi.fn().mockResolvedValue(undefined),
  resolveCheckoutUserId: vi.fn(async (params: { userId?: string }) =>
    params.userId ?? "user_123",
  ),
}));

// Mock invoice service — prevents real DB import during subscription_payment_success
vi.mock("@/lib/invoices", () => ({
  createInvoice: vi.fn().mockResolvedValue(undefined),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("LemonSqueezyProvider Webhook Handling", () => {
  let LemonSqueezyProvider: typeof import("@/lib/payments/providers/lemon-squeezy").LemonSqueezyProvider;

  beforeEach(async () => {
    vi.clearAllMocks();
    // Dynamic import to allow mocks to be set up first
    const lsModule = await import("@/lib/payments/providers/lemon-squeezy");
    LemonSqueezyProvider = lsModule.LemonSqueezyProvider;
  });

  describe("HMAC Signature Verification", () => {
    it("should reject webhooks with invalid signature", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: { event_name: "subscription_created" },
        data: { id: "123", type: "subscriptions", attributes: {} },
      });

      const result = await provider.handleWebhook(payload, "invalid_signature");

      expect(result.success).toBe(false);
      expect(result.error).toContain("signature");
    });

    it("should accept webhooks with valid signature", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: {
          event_name: "subscription_created",
          custom_data: { userId: "user_123" },
        },
        data: {
          id: "123",
          type: "subscriptions",
          attributes: {
            status: "active",
            customer_id: 456,
            variant_id: 789,
            renews_at: "2026-02-01T00:00:00Z",
            ends_at: null,
          },
        },
      });
      const signature = generateSignature(payload);

      const result = await provider.handleWebhook(payload, signature);

      expect(result.success).toBe(true);
    });

    it("should reject webhooks with wrong secret signature", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: { event_name: "subscription_created" },
        data: { id: "123", type: "subscriptions", attributes: {} },
      });
      // Generate signature with wrong secret
      const wrongSignature = generateSignature(payload, "wrong_secret");

      const result = await provider.handleWebhook(payload, wrongSignature);

      expect(result.success).toBe(false);
      expect(result.error).toContain("signature");
    });
  });

  describe("Event Routing", () => {
    it("should process subscription_created event", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: {
          event_name: "subscription_created",
          custom_data: { userId: "user_123" },
        },
        data: {
          id: "sub_123",
          type: "subscriptions",
          attributes: {
            status: "active",
            customer_id: 456,
            variant_id: 789,
            renews_at: "2026-02-01T00:00:00Z",
            ends_at: null,
          },
        },
      });
      const signature = generateSignature(payload);

      const result = await provider.handleWebhook(payload, signature);

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.created");
    });

    it("should process subscription_updated event", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: {
          event_name: "subscription_updated",
          custom_data: { userId: "user_123" },
        },
        data: {
          id: "sub_123",
          type: "subscriptions",
          attributes: {
            status: "active",
            customer_id: 456,
            variant_id: 789,
            renews_at: "2026-03-01T00:00:00Z",
            ends_at: null,
          },
        },
      });
      const signature = generateSignature(payload);

      const result = await provider.handleWebhook(payload, signature);

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.updated");
    });

    it("should include event name and resource type in webhook idempotency keys", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: {
          event_name: "subscription_updated",
          custom_data: { userId: "user_123" },
        },
        data: {
          id: "sub_123",
          type: "subscriptions",
          attributes: {
            status: "active",
            customer_id: 456,
            variant_id: 789,
            renews_at: "2026-03-01T00:00:00Z",
            ends_at: null,
          },
        },
      });
      const signature = generateSignature(payload);

      await provider.handleWebhook(payload, signature);

      const { logWebhookEventStart } = await import("@/lib/payments/db-sync");
      expect(logWebhookEventStart).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: "lemon-squeezy",
          eventId: "subscription_updated:subscriptions:sub_123",
          eventType: "subscription_updated",
        }),
      );
    });

    it("should process subscription_cancelled event", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: {
          event_name: "subscription_cancelled",
          custom_data: { userId: "user_123" },
        },
        data: {
          id: "sub_123",
          type: "subscriptions",
          attributes: {
            status: "cancelled",
            customer_id: 456,
            ends_at: "2026-02-01T00:00:00Z",
          },
        },
      });
      const signature = generateSignature(payload);

      const result = await provider.handleWebhook(payload, signature);

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.deleted");
    });

    it("should process subscription_payment_success event", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: { event_name: "subscription_payment_success" },
        data: {
          id: "inv_123",
          type: "subscription-invoices",
          attributes: {
            subscription_id: 123,
            total: 1999,
            currency: "USD",
            status: "paid",
          },
        },
      });
      const signature = generateSignature(payload);

      const result = await provider.handleWebhook(payload, signature);

      expect(result.success).toBe(true);
    });

    it("should process subscription_payment_failed event", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: { event_name: "subscription_payment_failed" },
        data: {
          id: "sub_123",
          type: "subscriptions",
          attributes: {
            status: "past_due",
            customer_id: 456,
          },
        },
      });
      const signature = generateSignature(payload);

      const result = await provider.handleWebhook(payload, signature);

      expect(result.success).toBe(true);
    });

    it("should handle unknown event types gracefully", async () => {
      const provider = new LemonSqueezyProvider();
      const payload = JSON.stringify({
        meta: { event_name: "unknown_event" },
        data: { id: "123", type: "unknown", attributes: {} },
      });
      const signature = generateSignature(payload);

      const result = await provider.handleWebhook(payload, signature);

      // Should succeed but with undefined event type mapping
      expect(result.success).toBe(true);
    });
  });

  describe("Buffer Payload Handling", () => {
    it("should handle Buffer payloads", async () => {
      const provider = new LemonSqueezyProvider();
      const payloadString = JSON.stringify({
        meta: {
          event_name: "subscription_created",
          custom_data: { userId: "user_123" },
        },
        data: {
          id: "sub_123",
          type: "subscriptions",
          attributes: {
            status: "active",
            customer_id: 456,
            variant_id: 789,
            renews_at: "2026-02-01T00:00:00Z",
            ends_at: null,
          },
        },
      });
      const payload = Buffer.from(payloadString);
      const signature = generateSignature(payloadString);

      const result = await provider.handleWebhook(payload, signature);

      expect(result.success).toBe(true);
    });
  });

  describe("Error Handling", () => {
    it("should handle malformed JSON gracefully", async () => {
      // Suppress expected console.error from the provider's catch block
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      const provider = new LemonSqueezyProvider();
      const payload = "not valid json";
      const signature = generateSignature(payload);

      const result = await provider.handleWebhook(payload, signature);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();

      consoleSpy.mockRestore();
    });
  });
});

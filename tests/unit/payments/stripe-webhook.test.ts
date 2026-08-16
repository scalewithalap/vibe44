/**
 * =============================================================================
 * STRIPE WEBHOOK UNIT TESTS
 * =============================================================================
 *
 * Tests for Stripe payment provider webhook handling.
 * Verifies signature validation and event routing.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// TEST UTILITIES
// =============================================================================

const WEBHOOK_SECRET = "whsec_test_stripe_secret";

// =============================================================================
// MOCK SETUP
// =============================================================================

// Mock environment
vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_stripe_key");
vi.stubEnv("STRIPE_WEBHOOK_SECRET", WEBHOOK_SECRET);

// Mock Stripe SDK - this mock must exactly match how stripe is used
const mockConstructEvent = vi.fn();

vi.mock("stripe", () => {
  return {
    default: class MockStripe {
      webhooks = {
        constructEvent: mockConstructEvent,
      };
      checkout = {
        sessions: {
          create: vi.fn().mockResolvedValue({
            id: "cs_test_123",
            url: "https://checkout.stripe.com/cs_test_123",
          }),
        },
      };
      billingPortal = {
        sessions: {
          create: vi.fn().mockResolvedValue({
            url: "https://billing.stripe.com/session_123",
          }),
        },
      };
      customers = {
        list: vi.fn().mockResolvedValue({ data: [] }),
        create: vi.fn().mockResolvedValue({ id: "cus_test_123" }),
      };
      subscriptions = {
        retrieve: vi.fn().mockResolvedValue({
          id: "sub_test_123",
          status: "active",
          items: {
            data: [
              {
                price: { id: "price_123" },
                current_period_start: 1704067200,
                current_period_end: 1706745600,
              },
            ],
          },
          cancel_at_period_end: false,
          trial_end: null,
        }),
        update: vi.fn().mockResolvedValue({}),
      };
    },
  };
});

// Mock database sync functions
vi.mock("@/lib/payments/db-sync", () => ({
  syncSubscriptionToDb: vi.fn().mockResolvedValue(undefined),
  getCustomerIdByUserId: vi.fn().mockResolvedValue(null),
  saveCustomerId: vi.fn().mockResolvedValue(undefined),
  getUserIdByCustomerId: vi.fn().mockResolvedValue("user_123"),
  isWebhookEventProcessed: vi.fn().mockResolvedValue(false),
  logWebhookEventStart: vi.fn().mockResolvedValue("log_stripe_123"),
  logWebhookEventComplete: vi.fn().mockResolvedValue(undefined),
  resolveCheckoutUserId: vi.fn(async (params: { userId?: string }) =>
    params.userId ?? "user_123",
  ),
}));

// Mock invoice service (dynamically imported in handleInvoicePaid)
vi.mock("@/lib/invoices", () => ({
  createInvoice: vi.fn().mockResolvedValue({
    id: "inv_test_123",
    invoiceNumber: "INV-2026-0001",
  }),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("StripeProvider Webhook Handling", () => {
  let StripeProvider: typeof import("@/lib/payments/providers/stripe").StripeProvider;

  beforeEach(async () => {
    vi.clearAllMocks();
    // Reset module cache to ensure fresh import with mocks
    vi.resetModules();
    // Dynamic import to allow mocks to be set up first
    const stripeModule = await import("@/lib/payments/providers/stripe");
    StripeProvider = stripeModule.StripeProvider;
  });

  describe("Signature Verification", () => {
    it("should reject webhooks with invalid signature", async () => {
      const provider = new StripeProvider();
      const payload = JSON.stringify({ type: "checkout.session.completed" });

      // Mock constructEvent to throw for invalid signature
      mockConstructEvent.mockImplementationOnce(() => {
        throw new Error("Invalid signature");
      });

      const result = await provider.handleWebhook(payload, "invalid_sig");

      expect(result.success).toBe(false);
      expect(result.error).toContain("Invalid signature");
    });

    it("should accept webhooks with valid signature", async () => {
      const provider = new StripeProvider();
      const payload = "{}";

      // Mock constructEvent to return valid event
      mockConstructEvent.mockReturnValueOnce({
        type: "customer.subscription.created",
        data: {
          object: {
            id: "sub_123",
            status: "active",
            customer: "cus_123",
            items: {
              data: [{ price: { id: "price_123" } }],
            },
            current_period_start: 1704067200,
            current_period_end: 1706745600,
            cancel_at_period_end: false,
          },
        },
      });

      const result = await provider.handleWebhook(payload, "valid_sig_header");

      expect(result.success).toBe(true);
    });
  });

  describe("Event Routing", () => {
    it("should process checkout.session.completed event", async () => {
      const provider = new StripeProvider();

      mockConstructEvent.mockReturnValueOnce({
        type: "checkout.session.completed",
        data: {
          object: {
            id: "cs_123",
            mode: "subscription",
            subscription: "sub_123",
            customer: "cus_123",
            metadata: { userId: "user_123" },
          },
        },
      });

      const result = await provider.handleWebhook("{}", "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("checkout.completed");
    });

    it("should process customer.subscription.updated event", async () => {
      const provider = new StripeProvider();

      mockConstructEvent.mockReturnValueOnce({
        type: "customer.subscription.updated",
        data: {
          object: {
            id: "sub_123",
            status: "active",
            customer: "cus_123",
            items: {
              data: [{ price: { id: "price_123" } }],
            },
            current_period_start: 1704067200,
            current_period_end: 1706745600,
            cancel_at_period_end: false,
          },
        },
      });

      const result = await provider.handleWebhook("{}", "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.updated");
    });

    it("should process customer.subscription.paused event as a subscription update", async () => {
      const provider = new StripeProvider();

      mockConstructEvent.mockReturnValueOnce({
        type: "customer.subscription.paused",
        data: {
          object: {
            id: "sub_123",
            status: "paused",
            customer: "cus_123",
            items: {
              data: [{ price: { id: "price_123" } }],
            },
            cancel_at_period_end: false,
          },
        },
      });

      const result = await provider.handleWebhook("{}", "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.updated");
    });

    it("should process customer.subscription.deleted event", async () => {
      const provider = new StripeProvider();

      mockConstructEvent.mockReturnValueOnce({
        type: "customer.subscription.deleted",
        data: {
          object: {
            id: "sub_123",
            status: "canceled",
            customer: "cus_123",
            items: {
              data: [{ price: { id: "price_123" } }],
            },
          },
        },
      });

      const result = await provider.handleWebhook("{}", "valid_sig");

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.deleted");
    });

    it("should process invoice.paid event", async () => {
      const provider = new StripeProvider();

      mockConstructEvent.mockReturnValueOnce({
        type: "invoice.paid",
        data: {
          object: {
            id: "in_123",
            customer: "cus_123",
            subscription: "sub_123",
            amount_paid: 1999,
            currency: "usd",
            status: "paid",
          },
        },
      });

      const result = await provider.handleWebhook("{}", "valid_sig");

      expect(result.success).toBe(true);
    });

    it("should process invoice.payment_failed event", async () => {
      const provider = new StripeProvider();

      mockConstructEvent.mockReturnValueOnce({
        type: "invoice.payment_failed",
        data: {
          object: {
            id: "in_123",
            customer: "cus_123",
            subscription: "sub_123",
            amount_due: 1999,
            currency: "usd",
            status: "open",
          },
        },
      });

      const result = await provider.handleWebhook("{}", "valid_sig");

      expect(result.success).toBe(true);
    });

    it("should handle unknown event types gracefully", async () => {
      const provider = new StripeProvider();

      mockConstructEvent.mockReturnValueOnce({
        type: "unknown.event.type",
        data: { object: {} },
      });

      const result = await provider.handleWebhook("{}", "valid_sig");

      expect(result.success).toBe(true);
    });
  });

  describe("Buffer Payload Handling", () => {
    it("should handle Buffer payloads", async () => {
      const provider = new StripeProvider();
      const payload = Buffer.from("{}");

      mockConstructEvent.mockReturnValueOnce({
        type: "customer.subscription.created",
        data: {
          object: {
            id: "sub_123",
            status: "active",
            customer: "cus_123",
            items: {
              data: [{ price: { id: "price_123" } }],
            },
            current_period_start: 1704067200,
            current_period_end: 1706745600,
            cancel_at_period_end: false,
          },
        },
      });

      const result = await provider.handleWebhook(payload, "valid_sig");

      expect(result.success).toBe(true);
    });
  });
});

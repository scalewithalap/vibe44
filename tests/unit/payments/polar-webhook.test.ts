/**
 * =============================================================================
 * POLAR WEBHOOK UNIT TESTS
 * =============================================================================
 *
 * Tests for Polar payment provider webhook handling.
 * Verifies signature validation and event routing.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock environment
vi.stubEnv("POLAR_API_KEY", "test_polar_token");
vi.stubEnv("POLAR_WEBHOOK_SECRET", "whsec_test_polar_secret");
vi.stubEnv("POLAR_ORGANIZATION_ID", "org_test_123");

// =============================================================================
// MOCK SETUP
// =============================================================================

// Mock the Polar SDK webhook validation
vi.mock("@polar-sh/sdk/webhooks", () => ({
  validateEvent: vi.fn((payload: string, headers: Record<string, string>) => {
    // Simulate signature validation
    if (!headers["webhook-signature"]) {
      throw new Error("Missing signature");
    }

    // Parse and return the event
    return JSON.parse(payload);
  }),
  WebhookVerificationError: class WebhookVerificationError extends Error {
    constructor(message: string) {
      super(message);
      this.name = "WebhookVerificationError";
    }
  },
}));

// Mock database sync functions
vi.mock("@/lib/payments/db-sync", () => ({
  syncSubscriptionToDb: vi.fn().mockResolvedValue(undefined),
  getCustomerIdByUserId: vi.fn().mockResolvedValue(null),
  saveCustomerId: vi.fn().mockResolvedValue(undefined),
  getUserIdByCustomerId: vi.fn().mockResolvedValue("user_123"),
  isWebhookEventProcessed: vi.fn().mockResolvedValue(false),
  logWebhookEventStart: vi.fn().mockResolvedValue("log_polar_123"),
  logWebhookEventComplete: vi.fn().mockResolvedValue(undefined),
  resolveCheckoutUserId: vi.fn(async (params: { userId?: string }) =>
    params.userId ?? "user_123",
  ),
}));

// Mock Polar client
vi.mock("@polar-sh/sdk", () => ({
  Polar: vi.fn().mockImplementation(() => ({
    checkouts: {
      create: vi.fn().mockResolvedValue({
        id: "checkout_123",
        url: "https://checkout.polar.sh/checkout_123",
      }),
    },
    customers: {
      list: vi.fn().mockResolvedValue({ result: [] }),
      create: vi.fn().mockResolvedValue({ id: "customer_123" }),
    },
    customerSessions: {
      create: vi.fn().mockResolvedValue({
        customerPortalUrl: "https://polar.sh/portal/session_123",
      }),
    },
  })),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("PolarProvider Webhook Handling", () => {
  let PolarProvider: typeof import("@/lib/payments/providers/polar").PolarProvider;

  beforeEach(async () => {
    vi.clearAllMocks();
    // Dynamic import to allow mocks to be set up first
    const polarModule = await import("@/lib/payments/providers/polar");
    PolarProvider = polarModule.PolarProvider;
  });

  describe("handleWebhook", () => {
    it("should reject webhooks with missing signature", async () => {
      const provider = new PolarProvider();
      const payload = JSON.stringify({
        type: "subscription.created",
        data: { id: "sub_123" },
      });

      // Mock validateEvent to throw for missing signature
      const { validateEvent } = await import("@polar-sh/sdk/webhooks");
      const { WebhookVerificationError } =
        await import("@polar-sh/sdk/webhooks");
      vi.mocked(validateEvent).mockImplementationOnce(() => {
        throw new WebhookVerificationError("Invalid signature");
      });

      const result = await provider.handleWebhook(payload, {});

      expect(result.success).toBe(false);
      expect(result.error).toContain("signature");
    });

    it("should process subscription.created event", async () => {
      const provider = new PolarProvider();
      const payload = JSON.stringify({
        type: "subscription.created",
        data: {
          id: "sub_123",
          status: "active",
          customer_id: "customer_123",
          product: { id: "prod_123", name: "Pro Plan" },
          price: {
            id: "price_123",
            amount_type: "fixed",
            price_amount: 1999,
            price_currency: "usd",
            recurring_interval: "month",
          },
          current_period_start: "2026-01-01T00:00:00Z",
          current_period_end: "2026-02-01T00:00:00Z",
          cancel_at_period_end: false,
        },
      });

      const result = await provider.handleWebhook(payload, {
        "webhook-signature": "valid_signature",
      });

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.created");
    });

    it("should process subscription.updated event", async () => {
      const provider = new PolarProvider();
      const payload = JSON.stringify({
        type: "subscription.updated",
        data: {
          id: "sub_123",
          status: "active",
          customer_id: "customer_123",
          product: { id: "prod_123", name: "Pro Plan" },
          price: {
            id: "price_123",
            amount_type: "fixed",
            price_amount: 1999,
            price_currency: "usd",
            recurring_interval: "month",
          },
          current_period_start: "2026-01-01T00:00:00Z",
          current_period_end: "2026-02-01T00:00:00Z",
          cancel_at_period_end: false,
        },
      });

      const result = await provider.handleWebhook(payload, {
        "webhook-signature": "valid_signature",
      });

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.updated");
    });

    it("should use the provider delivery ID for webhook idempotency", async () => {
      const provider = new PolarProvider();
      const payload = JSON.stringify({
        type: "subscription.updated",
        data: {
          id: "sub_123",
          status: "active",
          customer_id: "customer_123",
          product: { id: "prod_123", name: "Pro Plan" },
          price: {
            id: "price_123",
            amount_type: "fixed",
            price_amount: 1999,
            price_currency: "usd",
            recurring_interval: "month",
          },
          current_period_start: "2026-01-01T00:00:00Z",
          current_period_end: "2026-02-01T00:00:00Z",
          cancel_at_period_end: false,
        },
      });

      await provider.handleWebhook(payload, {
        "webhook-id": "evt_polar_delivery_123",
        "webhook-signature": "valid_signature",
      });

      const { logWebhookEventStart } = await import("@/lib/payments/db-sync");
      expect(logWebhookEventStart).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: "polar",
          eventId: "evt_polar_delivery_123",
          eventType: "subscription.updated",
        }),
      );
    });

    it("should include event type in fallback idempotency keys", async () => {
      const provider = new PolarProvider();
      const payload = JSON.stringify({
        type: "subscription.updated",
        data: {
          id: "sub_123",
          status: "active",
          customer_id: "customer_123",
          product: { id: "prod_123", name: "Pro Plan" },
          price: {
            id: "price_123",
            amount_type: "fixed",
            price_amount: 1999,
            price_currency: "usd",
            recurring_interval: "month",
          },
          current_period_start: "2026-01-01T00:00:00Z",
          current_period_end: "2026-02-01T00:00:00Z",
          cancel_at_period_end: false,
        },
      });

      await provider.handleWebhook(payload, {
        "webhook-signature": "valid_signature",
      });

      const { logWebhookEventStart } = await import("@/lib/payments/db-sync");
      expect(logWebhookEventStart).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: "polar",
          eventId: "subscription.updated:sub_123",
          eventType: "subscription.updated",
        }),
      );
    });

    it("should process subscription.canceled event", async () => {
      const provider = new PolarProvider();
      const payload = JSON.stringify({
        type: "subscription.canceled",
        data: {
          id: "sub_123",
          status: "canceled",
          customer_id: "customer_123",
          product: { id: "prod_123", name: "Pro Plan" },
          ended_at: "2026-02-01T00:00:00Z",
        },
      });

      const result = await provider.handleWebhook(payload, {
        "webhook-signature": "valid_signature",
      });

      expect(result.success).toBe(true);
      expect(result.eventType).toBe("subscription.deleted");
    });

    it("should handle unknown event types gracefully", async () => {
      const provider = new PolarProvider();
      const payload = JSON.stringify({
        type: "unknown.event",
        data: { id: "unknown_123" },
      });

      const result = await provider.handleWebhook(payload, {
        "webhook-signature": "valid_signature",
      });

      // Should succeed but with undefined event type mapping
      expect(result.success).toBe(true);
    });

    it("should handle Buffer payloads", async () => {
      const provider = new PolarProvider();
      const payloadObj = {
        type: "subscription.created",
        data: {
          id: "sub_123",
          status: "active",
          customer_id: "customer_123",
          product: { id: "prod_123", name: "Pro Plan" },
          price: {
            id: "price_123",
            amount_type: "fixed",
            price_amount: 1999,
            price_currency: "usd",
            recurring_interval: "month",
          },
          current_period_start: "2026-01-01T00:00:00Z",
          current_period_end: "2026-02-01T00:00:00Z",
          cancel_at_period_end: false,
        },
      };
      const payload = Buffer.from(JSON.stringify(payloadObj));

      const result = await provider.handleWebhook(payload, {
        "webhook-signature": "valid_signature",
      });

      expect(result.success).toBe(true);
    });
  });
});

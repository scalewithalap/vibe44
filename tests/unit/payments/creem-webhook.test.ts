/**
 * =============================================================================
 * CREEM WEBHOOK UNIT TESTS
 * =============================================================================
 *
 * Tests for Creem payment provider webhook lifecycle routing.
 *
 * =============================================================================
 */

import { createHmac } from "crypto";
import { describe, it, expect, vi, beforeEach } from "vitest";

const WEBHOOK_SECRET = "creem_test_secret";

vi.stubEnv("CREEM_API_KEY", "creem_test_key");
vi.stubEnv("CREEM_WEBHOOK_SECRET", WEBHOOK_SECRET);

const mockSyncSubscriptionToDb = vi.fn();

vi.mock("@/lib/payments/db-sync", () => ({
  saveCustomerId: vi.fn().mockResolvedValue(undefined),
  getCustomerIdByUserId: vi.fn().mockResolvedValue(null),
  getUserIdByCustomerId: vi.fn().mockResolvedValue("user_123"),
  savePurchase: vi.fn().mockResolvedValue("purchase_123"),
  convertAffiliateReferral: vi.fn().mockResolvedValue(undefined),
  syncSubscriptionToDb: (...args: unknown[]) =>
    mockSyncSubscriptionToDb(...args),
  updateProfileSubscription: vi.fn().mockResolvedValue(undefined),
  isWebhookEventProcessed: vi.fn().mockResolvedValue(false),
  logWebhookEventStart: vi.fn().mockResolvedValue("log_creem_123"),
  logWebhookEventComplete: vi.fn().mockResolvedValue(undefined),
  resolveCheckoutUserId: vi.fn(async (params: { userId?: string }) =>
    params.userId ?? "user_123",
  ),
}));

vi.mock("@/lib/config/pricing", () => ({
  isValidTierId: vi.fn(() => true),
  getDefaultTierId: vi.fn(() => "free"),
  PRICING_TIERS: {
    pro: {
      creem: {
        monthlyProductId: "prod_123",
      },
    },
  },
}));

vi.mock("@/lib/system/logger", () => ({
  log: {
    debug: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

function sign(payload: string): string {
  return createHmac("sha256", WEBHOOK_SECRET).update(payload).digest("hex");
}

describe("CreemProvider Webhook Handling", () => {
  let CreemProvider: typeof import("@/lib/payments/providers/creem").CreemProvider;

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.resetModules();
    const creemModule = await import("@/lib/payments/providers/creem");
    CreemProvider = creemModule.CreemProvider;
  });

  it("should process subscription.scheduled_cancel as a subscription update", async () => {
    const provider = new CreemProvider();
    const payload = JSON.stringify({
      id: "evt_123",
      event_type: "subscription.scheduled_cancel",
      created_at: 1767139200000,
      data: {
        id: "sub_123",
        status: "active",
        customer: { id: "cus_123" },
        product: { id: "prod_123" },
        current_period_start_date: "2026-01-01T00:00:00.000Z",
        current_period_end_date: "2026-02-01T00:00:00.000Z",
        canceled_at: "2026-01-15T00:00:00.000Z",
      },
    });

    const result = await provider.handleWebhook(payload, {
      "creem-signature": sign(payload),
    });

    expect(result.success).toBe(true);
    expect(result.eventType).toBe("subscription.updated");
    expect(mockSyncSubscriptionToDb).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user_123",
        provider: "creem",
        subscriptionId: "sub_123",
        customerId: "cus_123",
        status: "active",
        priceId: "prod_123",
        cancelAtPeriodEnd: true,
      }),
    );
  });

  it("should reject webhooks without a durable event ID", async () => {
    const provider = new CreemProvider();
    const payload = JSON.stringify({
      event_type: "subscription.scheduled_cancel",
      created_at: 1767139200000,
      data: {
        id: "sub_123",
        status: "active",
        customer: { id: "cus_123" },
        product: { id: "prod_123" },
      },
    });

    const result = await provider.handleWebhook(payload, {
      "creem-signature": sign(payload),
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe("Missing Creem event ID");
    expect(mockSyncSubscriptionToDb).not.toHaveBeenCalled();
  });
});

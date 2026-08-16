/**
 * =============================================================================
 * ONE-TIME CHECKOUT UNIT TESTS
 * =============================================================================
 *
 * Tests for one-time (lifetime) checkout flow via app/actions/billing.ts.
 * Verifies that the createCheckout action correctly routes one_time purchases
 * to "payment" mode and passes through referral/quantity data.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");
vi.stubEnv("SUPABASE_SECRET_KEY", "test_secret_key");
vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://test.com");
vi.stubEnv(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test",
);

// Mock cookies — include referral cookie
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn((name: string) =>
      name === "referral_id" ? { value: "ref_partner_abc" } : undefined,
    ),
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
  }),
}));

// Mock redirect — non-throwing mock (vi.resetModules() removal keeps reference stable)
const mockRedirect = vi.fn();
vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => mockRedirect(...(args as [string])),
}));

// Mock next-intl
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

// Mock Sentry
vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

// Mock activity logging
vi.mock("@/lib/activity", () => ({
  logActivity: vi.fn(),
}));

// Mock Supabase
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user_123", email: "test@example.com" } },
        error: null,
      }),
    },
  }),
}));

// Mock DB
vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi
          .fn()
          .mockResolvedValue([
            { email: "test@example.com", customerId: "cus_123" },
          ]),
      }),
    }),
  },
}));

// Mock schema
vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "id",
    email: "email",
    customerId: "customerId",
    subscriptionTier: "subscriptionTier",
  },
  subscriptions: {
    userId: "userId",
    currentPeriodStart: "currentPeriodStart",
    currentPeriodEnd: "currentPeriodEnd",
    createdAt: "createdAt",
  },
  purchases: {
    id: "id",
    userId: "userId",
    tierGranted: "tierGranted",
    status: "status",
    productId: "productId",
  },
  organizations: {},
  invoices: {},
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn(),
  desc: vi.fn(),
}));

// Mock config — include config.app.url
vi.mock("@/lib/config", () => ({
  getPriceId: vi.fn().mockReturnValue("price_lifetime_123"),
  getPricingTier: vi.fn().mockReturnValue({ name: "Pro" }),
  isDefaultTier: vi.fn((tierId: string) => tierId === "free"),
  PRICING_TIERS: {},
  IMPERSONATION_MAX_AGE_SECONDS: 3600,
  config: { app: { url: "https://test.com" } },
}));

// Mock payment provider
const mockCreateCheckoutSession = vi.fn();
vi.mock("@/lib/payments", () => ({
  getPaymentProvider: vi.fn().mockResolvedValue({
    createCheckoutSession: (...args: unknown[]) =>
      mockCreateCheckoutSession(...args),
  }),
  getPaymentProviderType: vi.fn().mockReturnValue("stripe"),
}));

// Mock validations
vi.mock("@/lib/validations", () => ({
  billingSchemas: {
    checkout: {
      safeParse: (input: unknown) => ({ success: true, data: input }),
    },
    cancelSubscription: {
      safeParse: (input: unknown) => ({ success: true, data: input || {} }),
    },
    portalSession: {
      safeParse: (input: unknown) => ({ success: true, data: input || {} }),
    },
  },
}));

// =============================================================================
// TESTS
// =============================================================================

describe("One-Time Checkout Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should use payment mode for one_time interval", async () => {
    mockCreateCheckoutSession.mockResolvedValue({
      success: true,
      checkoutUrl: "https://checkout.stripe.com/lifetime_session",
    });

    const { createCheckout } = await import("@/app/actions/billing");

    await createCheckout({ tierId: "pro", interval: "one_time" });

    expect(mockRedirect).toHaveBeenCalledWith(
      "https://checkout.stripe.com/lifetime_session",
    );

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "payment",
      }),
    );
  });

  it("should use subscription mode for monthly interval", async () => {
    mockCreateCheckoutSession.mockResolvedValue({
      success: true,
      checkoutUrl: "https://checkout.stripe.com/monthly_session",
    });

    const { createCheckout } = await import("@/app/actions/billing");

    await createCheckout({ tierId: "pro", interval: "month" });

    expect(mockRedirect).toHaveBeenCalled();

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "subscription",
      }),
    );
  });

  it("should pass referral ID from cookie to checkout session", async () => {
    mockCreateCheckoutSession.mockResolvedValue({
      success: true,
      checkoutUrl: "https://checkout.stripe.com/ref_session",
    });

    const { createCheckout } = await import("@/app/actions/billing");

    await createCheckout({ tierId: "pro", interval: "one_time" });

    expect(mockRedirect).toHaveBeenCalled();

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      expect.objectContaining({
        referralId: "ref_partner_abc",
      }),
    );
  });

  it("should pass quantity to checkout session", async () => {
    mockCreateCheckoutSession.mockResolvedValue({
      success: true,
      checkoutUrl: "https://checkout.stripe.com/qty_session",
    });

    const { createCheckout } = await import("@/app/actions/billing");

    await createCheckout({ tierId: "pro", interval: "one_time", quantity: 5 });

    expect(mockRedirect).toHaveBeenCalledWith(
      "https://checkout.stripe.com/qty_session",
    );

    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      expect.objectContaining({
        quantity: 5,
      }),
    );
  });

  it("should return error when checkout session creation fails", async () => {
    mockCreateCheckoutSession.mockResolvedValue({
      success: false,
      error: "Payment provider unavailable",
    });

    const { createCheckout } = await import("@/app/actions/billing");
    const result = await createCheckout({
      tierId: "pro",
      interval: "one_time",
    });

    expect(result).toEqual({
      success: false,
      error: "checkoutCreateError",
    });
  });
});

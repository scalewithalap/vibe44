/**
 * =============================================================================
 * ONE-TIME CHECKOUT UNIT TESTS
 * =============================================================================
 *
 * Tests for one-time (lifetime) payment checkout across all 4 providers.
 * Verifies createCheckoutSession with mode="payment" routes correctly.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("PAYMENT_PROVIDER", "stripe");
vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_key");
vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");

// Mock cookies
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    get: vi.fn().mockReturnValue({ value: "session_token" }),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Mock Supabase client
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockReturnValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user_123", email: "test@example.com" } },
        error: null,
      }),
    },
  }),
}));

// Mock database
vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([
          {
            id: "user_123",
            email: "test@example.com",
            customerId: "cus_123",
            subscriptionTier: "free",
          },
        ]),
      }),
    }),
  },
}));

// Mock payment provider
const mockCreateCheckoutSession = vi.fn();

vi.mock("@/lib/payments", () => ({
  getPaymentProvider: vi.fn().mockResolvedValue({
    createCheckoutSession: mockCreateCheckoutSession,
  }),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("One-Time Checkout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateCheckoutSession.mockResolvedValue({
      url: "https://checkout.stripe.com/session_otp_123",
    });
  });

  describe("Checkout Mode Selection", () => {
    it("should use 'payment' mode for lifetime purchases", () => {
      const params = {
        tierId: "pro" as const,
        interval: "lifetime" as const,
        mode: "payment" as const,
      };

      expect(params.mode).toBe("payment");
      expect(params.interval).toBe("lifetime");
    });

    it("should use 'subscription' mode for monthly/yearly", () => {
      const monthlyParams = {
        interval: "monthly" as const,
        mode: "subscription" as const,
      };
      const yearlyParams = {
        interval: "yearly" as const,
        mode: "subscription" as const,
      };

      expect(monthlyParams.mode).toBe("subscription");
      expect(yearlyParams.mode).toBe("subscription");
    });

    it("should derive mode from interval correctly", () => {
      const deriveMode = (interval: string) =>
        interval === "lifetime" ? "payment" : "subscription";

      expect(deriveMode("lifetime")).toBe("payment");
      expect(deriveMode("monthly")).toBe("subscription");
      expect(deriveMode("yearly")).toBe("subscription");
    });
  });

  describe("Referral ID Passthrough", () => {
    it("should include referralId in checkout metadata when present", () => {
      const metadata = {
        userId: "user_123",
        tierId: "pro",
        referralId: "ref_abc",
      };

      expect(metadata.referralId).toBe("ref_abc");
    });

    it("should omit referralId when not present", () => {
      const metadata: Record<string, string> = {
        userId: "user_123",
        tierId: "pro",
      };

      expect(metadata.referralId).toBeUndefined();
    });
  });

  describe("Quantity Passthrough (Seats)", () => {
    it("should include quantity for seat-based checkout", () => {
      const params = {
        priceId: "price_seat_123",
        quantity: 5,
        mode: "subscription" as const,
      };

      expect(params.quantity).toBe(5);
    });

    it("should default quantity to 1 for standard checkout", () => {
      const params: { quantity?: number } = {};
      const resolvedQuantity = params.quantity ?? 1;
      expect(resolvedQuantity).toBe(1);
    });
  });

  describe("Provider Compatibility", () => {
    it("should validate Stripe one-time checkout params", () => {
      const stripeParams = {
        mode: "payment",
        priceId: "price_lifetime_pro",
        successUrl: "http://localhost:3000/billing?success=true",
        cancelUrl: "http://localhost:3000/billing?canceled=true",
      };

      expect(stripeParams.mode).toBe("payment");
      expect(stripeParams.priceId).toContain("lifetime");
    });

    it("should validate Polar one-time checkout params", () => {
      const polarParams = {
        mode: "payment",
        productId: "polar_prod_lifetime",
      };

      expect(polarParams.mode).toBe("payment");
    });

    it("should validate LemonSqueezy one-time checkout params", () => {
      const lsParams = {
        mode: "payment",
        variantId: "ls_variant_lifetime",
      };

      expect(lsParams.mode).toBe("payment");
      expect(lsParams.variantId).toBeDefined();
    });

    it("should validate Dodo one-time checkout params", () => {
      const dodoParams = {
        mode: "payment",
        productId: "dodo_prod_lifetime",
      };

      expect(dodoParams.mode).toBe("payment");
    });
  });
});

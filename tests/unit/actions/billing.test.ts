/**
 * =============================================================================
 * BILLING ACTIONS UNIT TESTS
 * =============================================================================
 *
 * Tests for app/actions/billing.ts server actions.
 * Mocks Supabase, DB, payment provider, and config.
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

// Mock cookies
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn().mockReturnValue(undefined),
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
  }),
}));

// Mock next/cache — revalidateTag/revalidatePath/unstable_cache
vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
  unstable_cache: vi.fn((fn: () => unknown) => fn),
}));

// Mock @/lib/config/cache — cachedQuery passes through the raw function
vi.mock("@/lib/config/cache", () => ({
  cachedQuery: (fn: () => unknown) => fn,
  CACHE_TAGS: {
    user: "user",
    projects: "projects",
    organizations: "organizations",
    billing: "billing",
    dashboard: "dashboard",
    blog: "blog",
    affiliates: "affiliates",
    waitlist: "waitlist",
    contacts: "contacts",
    apiKeys: "api-keys",
  },
  CACHE_TTL: { short: 60, medium: 300, long: 3600, day: 86400 },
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
const mockGetUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: (...args: unknown[]) => mockGetUser(...args),
    },
  }),
}));

// Mock DB
const mockDbSelect = vi.fn();
const mockDbUpdate = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    select: (...args: unknown[]) => mockDbSelect(...args),
    update: (...args: unknown[]) => mockDbUpdate(...args),
  },
}));

// Mock schema
vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "id",
    email: "email",
    customerId: "customerId",
    subscriptionTier: "subscriptionTier",
    subscriptionStatus: "subscriptionStatus",
    subscriptionId: "subscriptionId",
  },
  subscriptions: {
    providerSubscriptionId: "providerSubscriptionId",
  },
  purchases: {},
  organizations: {},
  invoices: {},
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn(),
  desc: vi.fn(),
}));

// Mock config — also mock app url via config
vi.mock("@/lib/config", () => ({
  IMPERSONATION_MAX_AGE_SECONDS: 3600,
  getPriceId: vi.fn().mockReturnValue("price_test_123"),
  getPricingTier: vi.fn().mockReturnValue({ name: "Pro" }),
  isDefaultTier: vi.fn((tierId: string) => tierId === "free"),
  isCreditsEnabled: vi.fn(() => false),
  PRICING_TIERS: {},
  config: { app: { url: "https://test.com" } },
}));
// Mock payment provider
const mockCreateCheckoutSession = vi.fn();
const mockCancelSubscription = vi.fn();
const mockCreateBillingPortalSession = vi.fn();
const mockGetSubscription = vi.fn();
vi.mock("@/lib/payments", () => ({
  getPaymentProvider: vi.fn().mockResolvedValue({
    createCheckoutSession: (...args: unknown[]) =>
      mockCreateCheckoutSession(...args),
    cancelSubscription: (...args: unknown[]) => mockCancelSubscription(...args),
    createBillingPortalSession: (...args: unknown[]) =>
      mockCreateBillingPortalSession(...args),
    getSubscription: (...args: unknown[]) => mockGetSubscription(...args),
  }),
  getPaymentProviderType: vi.fn().mockReturnValue("stripe"),
}));

const mockSyncSubscriptionToDb = vi.fn();
vi.mock("@/lib/payments/db-sync", () => ({
  syncSubscriptionToDb: (...args: unknown[]) =>
    mockSyncSubscriptionToDb(...args),
}));

// Mock validations — controllable safeParse for testing validation rejection
const mockCheckoutSafeParse = vi.fn(
  (input: unknown) =>
    ({ success: true, data: input }) as {
      success: boolean;
      data?: unknown;
      error?: { flatten: () => { fieldErrors: Record<string, string[]> } };
    },
);
vi.mock("@/lib/validations", () => ({
  billingSchemas: {
    checkout: {
      safeParse: (input: unknown) => mockCheckoutSafeParse(input),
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

describe("Billing Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default: authenticated user
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user_123", email: "test@example.com" } },
      error: null,
    });

    // Default: profile exists
    mockDbSelect.mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([
          {
            email: "test@example.com",
            customerId: "cus_123",
            subscriptionId: "sub_123",
          },
        ]),
      }),
    });

    // Default: DB update chain
    mockDbUpdate.mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      }),
    });

    // Reset safeParse to default (success) behavior
    mockCheckoutSafeParse.mockImplementation((input: unknown) => ({
      success: true as const,
      data: input,
    }));
  });

  // ---------------------------------------------------------------------------
  // createCheckout
  // ---------------------------------------------------------------------------

  describe("createCheckout", () => {
    it("should reject unauthenticated users", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { createCheckout } = await import("@/app/actions/billing");
      const result = await createCheckout({
        tierId: "pro",
        interval: "month",
      });

      expect(result).toEqual({ success: false, error: "unauthorized" });
    });

    it("should reject free tier checkout", async () => {
      const { createCheckout } = await import("@/app/actions/billing");
      const result = await createCheckout({
        tierId: "free",
        interval: "month",
      });

      expect(result).toEqual({
        success: false,
        error: "freeTierCheckoutError",
      });
    });

    it("should redirect to checkout URL on success", async () => {
      mockCreateCheckoutSession.mockResolvedValue({
        success: true,
        checkoutUrl: "https://checkout.stripe.com/session_123",
      });

      const { createCheckout } = await import("@/app/actions/billing");

      await createCheckout({ tierId: "pro", interval: "month" });

      // Verify redirect was called with the checkout URL
      expect(mockRedirect).toHaveBeenCalledWith(
        "https://checkout.stripe.com/session_123",
      );

      expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
        expect.objectContaining({
          priceId: "price_test_123",
          userId: "user_123",
          mode: "subscription",
        }),
      );
    });

    it("should use payment mode for one_time interval", async () => {
      mockCreateCheckoutSession.mockResolvedValue({
        success: true,
        checkoutUrl: "https://checkout.stripe.com/session_456",
      });

      const { createCheckout } = await import("@/app/actions/billing");

      await createCheckout({ tierId: "pro", interval: "one_time" });

      expect(mockRedirect).toHaveBeenCalled();

      expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: "payment",
        }),
      );
    });

    it("should reject external checkout redirect URLs", async () => {
      const { createCheckout } = await import("@/app/actions/billing");
      const result = await createCheckout({
        tierId: "pro",
        interval: "month",
        successUrl: "https://evil.example/success",
      });

      expect(result).toEqual({ success: false, error: "invalidInput" });
      expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
    });

    it("should reject invalid checkout input when validation fails", async () => {
      mockCheckoutSafeParse.mockReturnValueOnce({
        success: false,
        error: {
          flatten: () => ({
            fieldErrors: {
              tierId: ["Invalid tier"],
              interval: ["Invalid interval"],
            },
          }),
        },
      });

      const { createCheckout } = await import("@/app/actions/billing");
      const result = await createCheckout({
        tierId: "invalid_tier" as "pro",
        interval: "invalid" as "month",
      });

      expect(result).toEqual(
        expect.objectContaining({
          success: false,
        }),
      );
      // Payment provider should never be called on validation failure
      expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // getSubscriptionStatus
  // ---------------------------------------------------------------------------

  describe("getSubscriptionStatus", () => {
    it("should return null when unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { getSubscriptionStatus } = await import("@/app/actions/billing");
      const result = await getSubscriptionStatus();

      expect(result).toBeNull();
    });

    it("should return profile subscription data", async () => {
      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              tier: "pro",
              status: "active",
              subscriptionId: "sub_123",
              customerId: "cus_123",
            },
          ]),
        }),
      });

      const { getSubscriptionStatus } = await import("@/app/actions/billing");
      const result = await getSubscriptionStatus();

      expect(result).toEqual({
        tier: "pro",
        status: "active",
        subscriptionId: "sub_123",
        customerId: "cus_123",
      });
    });
  });

  // ---------------------------------------------------------------------------
  // cancelSubscription
  // ---------------------------------------------------------------------------

  describe("cancelSubscription", () => {
    it("should reject unauthenticated users", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { cancelSubscription } = await import("@/app/actions/billing");
      const result = await cancelSubscription();

      expect(result).toEqual({ success: false, error: "unauthorized" });
    });

    it("should cancel subscription via payment provider", async () => {
      mockCancelSubscription.mockResolvedValue(undefined);

      const { cancelSubscription } = await import("@/app/actions/billing");
      const result = await cancelSubscription({ immediate: false });

      expect(result).toEqual({ success: true });
      expect(mockCancelSubscription).toHaveBeenCalledWith("sub_123", false);
    });
  });

  // ---------------------------------------------------------------------------
  // openBillingPortal
  // ---------------------------------------------------------------------------

  describe("openBillingPortal", () => {
    it("should mark default billing return URL for portal reconciliation", async () => {
      mockCreateBillingPortalSession.mockResolvedValue({
        success: true,
        portalUrl: "https://billing.stripe.com/session_123",
      });

      const { openBillingPortal } = await import("@/app/actions/billing");

      await openBillingPortal();

      expect(mockCreateBillingPortalSession).toHaveBeenCalledWith(
        "cus_123",
        "https://test.com/dashboard/billing?portal_return=1",
      );
      expect(mockRedirect).toHaveBeenCalledWith(
        "https://billing.stripe.com/session_123",
      );
    });

    it("should reject external portal return URLs", async () => {
      const { openBillingPortal } = await import("@/app/actions/billing");

      const result = await openBillingPortal({
        returnUrl: "https://evil.example/billing",
      });

      expect(result).toEqual({ success: false, error: "invalidInput" });
      expect(mockCreateBillingPortalSession).not.toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // syncBillingFromProvider
  // ---------------------------------------------------------------------------

  describe("syncBillingFromProvider", () => {
    it("should sync the current provider subscription to the database", async () => {
      const periodStart = new Date("2026-01-01T00:00:00.000Z");
      const periodEnd = new Date("2026-02-01T00:00:00.000Z");
      mockGetSubscription.mockResolvedValue({
        id: "sub_123",
        customerId: "cus_123",
        userId: "user_123",
        status: "active",
        priceId: "price_pro_monthly",
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: true,
      });

      const { syncBillingFromProvider } = await import("@/app/actions/billing");
      const result = await syncBillingFromProvider();

      expect(result).toEqual({ success: true, synced: true });
      expect(mockGetSubscription).toHaveBeenCalledWith("sub_123");
      expect(mockSyncSubscriptionToDb).toHaveBeenCalledWith({
        userId: "user_123",
        provider: "stripe",
        subscriptionId: "sub_123",
        customerId: "cus_123",
        status: "active",
        priceId: "price_pro_monthly",
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: true,
        trialEnd: undefined,
      });
    });
  });
});

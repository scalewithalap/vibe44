/**
 * =============================================================================
 * PAYMENT PROVIDER FACTORY UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/payments/index.ts — getPaymentProvider factory.
 * Mocks: dynamic imports for each provider class.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK PROVIDER CLASSES
// =============================================================================

class MockStripeProvider {
  readonly name = "Stripe";
}

class MockPolarProvider {
  readonly name = "Polar";
}

class MockLemonSqueezyProvider {
  readonly name = "LemonSqueezy";
}

class MockDodoProvider {
  readonly name = "Dodo";
}

class MockCreemProvider {
  readonly name = "Creem";
}

// Mock all provider dynamic imports
vi.mock("@/lib/payments/providers/stripe", () => ({
  StripeProvider: MockStripeProvider,
}));

vi.mock("@/lib/payments/providers/polar", () => ({
  PolarProvider: MockPolarProvider,
}));

vi.mock("@/lib/payments/providers/lemon-squeezy", () => ({
  LemonSqueezyProvider: MockLemonSqueezyProvider,
}));

vi.mock("@/lib/payments/providers/dodo", () => ({
  DodoProvider: MockDodoProvider,
}));

vi.mock("@/lib/payments/providers/creem", () => ({
  CreemProvider: MockCreemProvider,
}));

// =============================================================================
// TESTS
// =============================================================================

describe("getPaymentProvider", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    // Reset module cache to clear provider cache between tests
    vi.resetModules();
  });

  async function importFactory() {
    const mod = await import("@/lib/payments/index");
    return mod.getPaymentProvider;
  }

  it("should default to Stripe when PAYMENT_PROVIDER is not set", async () => {
    vi.stubEnv("PAYMENT_PROVIDER", "");
    const getPaymentProvider = await importFactory();
    const provider = await getPaymentProvider();
    expect(provider.name).toBe("Stripe");
  });

  it("should return Polar when PAYMENT_PROVIDER is 'polar'", async () => {
    vi.stubEnv("PAYMENT_PROVIDER", "polar");
    const getPaymentProvider = await importFactory();
    const provider = await getPaymentProvider();
    expect(provider.name).toBe("Polar");
  });

  it("should return LemonSqueezy when PAYMENT_PROVIDER is 'lemon-squeezy'", async () => {
    vi.stubEnv("PAYMENT_PROVIDER", "lemon-squeezy");
    const getPaymentProvider = await importFactory();
    const provider = await getPaymentProvider();
    expect(provider.name).toBe("LemonSqueezy");
  });

  it("should return Dodo when PAYMENT_PROVIDER is 'dodo'", async () => {
    vi.stubEnv("PAYMENT_PROVIDER", "dodo");
    const getPaymentProvider = await importFactory();
    const provider = await getPaymentProvider();
    expect(provider.name).toBe("Dodo");
  });

  it("should return Creem when PAYMENT_PROVIDER is 'creem'", async () => {
    vi.stubEnv("PAYMENT_PROVIDER", "creem");
    const getPaymentProvider = await importFactory();
    const provider = await getPaymentProvider();
    expect(provider.name).toBe("Creem");
  });

  it("should cache provider instances on repeated calls", async () => {
    vi.stubEnv("PAYMENT_PROVIDER", "stripe");
    const getPaymentProvider = await importFactory();
    const first = await getPaymentProvider();
    const second = await getPaymentProvider();
    expect(first).toBe(second);
  });
});

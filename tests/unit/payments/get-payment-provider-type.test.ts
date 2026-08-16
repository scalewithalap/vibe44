/**
 * =============================================================================
 * GET PAYMENT PROVIDER TYPE UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/payments/index.ts — getPaymentProviderType and isProviderActive.
 *
 * =============================================================================
 */

import { describe, it, expect, afterEach } from "vitest";
import { getPaymentProviderType, isProviderActive } from "@/lib/payments/index";
import { DEFAULT_PAYMENT_PROVIDER } from "@/lib/payments/types";

/**
 * These tests specifically target the getPaymentProviderType and isProviderActive
 * helper functions in the payments module.
 *
 * NOTE: getPaymentProviderType directly accesses process.env.PAYMENT_PROVIDER
 * rather than the pre-initialized config object, making it dynamic and
 * straightforward to test by environment variable manipulation.
 */

describe("getPaymentProviderType", () => {
  const originalEnv = process.env.PAYMENT_PROVIDER;

  afterEach(() => {
    process.env.PAYMENT_PROVIDER = originalEnv;
  });

  it("should return DEFAULT_PAYMENT_PROVIDER when PAYMENT_PROVIDER is not set", () => {
    delete process.env.PAYMENT_PROVIDER;
    expect(getPaymentProviderType()).toBe(DEFAULT_PAYMENT_PROVIDER);
  });

  it("should return 'stripe' when PAYMENT_PROVIDER is 'stripe'", () => {
    process.env.PAYMENT_PROVIDER = "stripe";
    expect(getPaymentProviderType()).toBe("stripe");
  });

  it("should return 'polar' when PAYMENT_PROVIDER is 'polar'", () => {
    process.env.PAYMENT_PROVIDER = "polar";
    expect(getPaymentProviderType()).toBe("polar");
  });

  it("should return 'lemon-squeezy' when PAYMENT_PROVIDER is 'lemon-squeezy'", () => {
    process.env.PAYMENT_PROVIDER = "lemon-squeezy";
    expect(getPaymentProviderType()).toBe("lemon-squeezy");
  });

  it("should return 'dodo' when PAYMENT_PROVIDER is 'dodo'", () => {
    process.env.PAYMENT_PROVIDER = "dodo";
    expect(getPaymentProviderType()).toBe("dodo");
  });

  it("should return 'creem' when PAYMENT_PROVIDER is 'creem'", () => {
    process.env.PAYMENT_PROVIDER = "creem";
    expect(getPaymentProviderType()).toBe("creem");
  });
});

describe("isProviderActive", () => {
  const originalEnv = process.env.PAYMENT_PROVIDER;

  afterEach(() => {
    process.env.PAYMENT_PROVIDER = originalEnv;
  });

  it("should return true if the provider is active", () => {
    process.env.PAYMENT_PROVIDER = "stripe";
    expect(isProviderActive("stripe")).toBe(true);
  });

  it("should return false if the provider is not active", () => {
    process.env.PAYMENT_PROVIDER = "stripe";
    expect(isProviderActive("polar")).toBe(false);
  });

  it("should return true for default provider when env is not set", () => {
    delete process.env.PAYMENT_PROVIDER;
    expect(isProviderActive(DEFAULT_PAYMENT_PROVIDER)).toBe(true);
  });
});

/**
 * =============================================================================
 * API KEY VALIDATOR TESTS
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { validateApiKey, validateApiKeys } from "../validator.js";

describe("validateApiKey", () => {
  // ─── Empty / skipped keys are always valid ──────────────────────────
  it("accepts empty string as valid (skipped)", () => {
    const r = validateApiKey("STRIPE_SECRET_KEY", "");
    expect(r.valid).toBe(true);
    expect(r.message).toBe("Skipped (empty)");
  });

  // ─── Supabase ──────────────────────────────────────────────────────
  it("validates Supabase URL format", () => {
    expect(validateApiKey("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co").valid).toBe(true);
    expect(validateApiKey("NEXT_PUBLIC_SUPABASE_URL", "not-a-url").valid).toBe(false);
    expect(validateApiKey("NEXT_PUBLIC_SUPABASE_URL", "https://example.com").valid).toBe(false);
  });

  it("validates Supabase publishable key prefix", () => {
    expect(validateApiKey("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_abc").valid).toBe(true);
    expect(validateApiKey("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "eyJhbGciOiJIUzI1NiJ9").valid).toBe(true);
    expect(validateApiKey("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "wrong_prefix").valid).toBe(false);
  });

  it("validates Supabase secret key prefix", () => {
    expect(validateApiKey("SUPABASE_SECRET_KEY", "sb_secret_abc").valid).toBe(true);
    expect(validateApiKey("SUPABASE_SECRET_KEY", "eyJhbGciOiJIUzI1NiJ9").valid).toBe(true);
    expect(validateApiKey("SUPABASE_SECRET_KEY", "wrong").valid).toBe(false);
  });

  // ─── Stripe ────────────────────────────────────────────────────────
  it("validates Stripe secret key prefix", () => {
    expect(validateApiKey("STRIPE_SECRET_KEY", "sk_test_abc123").valid).toBe(true);
    expect(validateApiKey("STRIPE_SECRET_KEY", "sk_live_abc123").valid).toBe(true);
    expect(validateApiKey("STRIPE_SECRET_KEY", "rk_test_abc123").valid).toBe(true);
    expect(validateApiKey("STRIPE_SECRET_KEY", "bad_key").valid).toBe(false);
  });

  it("validates Stripe publishable key prefix", () => {
    expect(validateApiKey("STRIPE_PUBLISHABLE_KEY", "pk_test_abc").valid).toBe(true);
    expect(validateApiKey("STRIPE_PUBLISHABLE_KEY", "pk_live_abc").valid).toBe(true);
    expect(validateApiKey("STRIPE_PUBLISHABLE_KEY", "wrong").valid).toBe(false);
  });

  // ─── AI providers ─────────────────────────────────────────────────
  it("validates Gemini API key", () => {
    expect(validateApiKey("GEMINI_API_KEY", "AIzaSyA_very_long_key_here").valid).toBe(true);
    expect(validateApiKey("GEMINI_API_KEY", "short").valid).toBe(false);
  });

  it("validates OpenAI API key prefix", () => {
    expect(validateApiKey("OPENAI_API_KEY", "sk-proj-abc123def").valid).toBe(true);
    expect(validateApiKey("OPENAI_API_KEY", "wrong").valid).toBe(false);
  });

  it("validates Anthropic API key prefix", () => {
    expect(validateApiKey("ANTHROPIC_API_KEY", "sk-ant-abc123").valid).toBe(true);
    expect(validateApiKey("ANTHROPIC_API_KEY", "sk-abc123").valid).toBe(false);
  });

  // ─── Email providers ──────────────────────────────────────────────
  it("validates Resend API key prefix", () => {
    expect(validateApiKey("RESEND_API_KEY", "re_abc123def456").valid).toBe(true);
    expect(validateApiKey("RESEND_API_KEY", "wrong").valid).toBe(false);
  });

  it("validates SendGrid API key prefix", () => {
    expect(validateApiKey("SENDGRID_API_KEY", "SG.abc123.def456").valid).toBe(true);
    expect(validateApiKey("SENDGRID_API_KEY", "wrong").valid).toBe(false);
  });

  it("validates Brevo API key prefix", () => {
    expect(validateApiKey("BREVO_API_KEY", "xkeysib-abc123def456").valid).toBe(true);
    expect(validateApiKey("BREVO_API_KEY", "wrong").valid).toBe(false);
  });

  // ─── Upstash ──────────────────────────────────────────────────────
  it("validates Upstash Redis URL", () => {
    expect(validateApiKey("UPSTASH_REDIS_REST_URL", "https://my-redis.upstash.io").valid).toBe(true);
    expect(validateApiKey("UPSTASH_REDIS_REST_URL", "not-a-url").valid).toBe(false);
  });

  // ─── Unknown keys ─────────────────────────────────────────────────
  it("accepts unknown keys without validation", () => {
    expect(validateApiKey("CUSTOM_KEY", "anything").valid).toBe(true);
  });
});

describe("validateApiKeys", () => {
  it("validates multiple keys at once", () => {
    const results = validateApiKeys({
      STRIPE_SECRET_KEY: "sk_test_valid",
      RESEND_API_KEY: "bad_prefix",
      GEMINI_API_KEY: "",
    });

    expect(results).toHaveLength(3);
    expect(results.find((r) => r.key === "STRIPE_SECRET_KEY")?.valid).toBe(true);
    expect(results.find((r) => r.key === "RESEND_API_KEY")?.valid).toBe(false);
    expect(results.find((r) => r.key === "GEMINI_API_KEY")?.valid).toBe(true); // empty = skipped
  });
});

/**
 * =============================================================================
 * GENERATOR TESTS
 * =============================================================================
 *
 * Tests that the .env generator produces correct output for every
 * payment provider, AI provider, and email provider combination.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { generateEnvContent, generateEnvExampleContent } from "../generator.js";
import type { SetupAnswers } from "../prompts.js";

// =============================================================================
// FIXTURES
// =============================================================================

function makeAnswers(overrides: Partial<SetupAnswers> = {}): SetupAnswers {
  return {
    projectName: "test-project",
    displayName: "Test Project",
    supportEmail: "test@example.com",
    paymentProvider: "stripe",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: true,
    voiceEnabled: false,
    apiKeys: {
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_pub_test",
      SUPABASE_SECRET_KEY: "sb_secret_test",
      STRIPE_SECRET_KEY: "sk_test_123",
      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "pk_test_123",
      GEMINI_API_KEY: "gem_test_123",
      RESEND_API_KEY: "re_test_123",
      UPSTASH_REDIS_REST_URL: "https://test.upstash.io",
      UPSTASH_REDIS_REST_TOKEN: "upstash_token_test",
    },
    ...overrides,
  };
}

// =============================================================================
// TEST SUITE
// =============================================================================

describe("generateEnvContent", () => {
  // ─── TEST 1: Valid .env.local for each payment provider ──────────────

  it.each([
    ["stripe", "STRIPE_SECRET_KEY", "PAYMENT_PROVIDER=stripe"],
    ["polar", "POLAR_ACCESS_TOKEN", "PAYMENT_PROVIDER=polar"],
    [
      "lemon-squeezy",
      "LEMON_SQUEEZY_API_KEY",
      "PAYMENT_PROVIDER=lemon-squeezy",
    ],
    ["dodo", "DODO_PAYMENTS_API_KEY", "PAYMENT_PROVIDER=dodo"],
    ["creem", "CREEM_API_KEY", "PAYMENT_PROVIDER=creem"],
  ] as const)(
    "produces valid .env.local for %s",
    (provider, expectedKey, expectedLine) => {
      const answers = makeAnswers({
        paymentProvider: provider,
        apiKeys: {
          ...makeAnswers().apiKeys,
          [expectedKey === "LEMON_SQUEEZY_API_KEY"
            ? "LEMONSQUEEZY_API_KEY"
            : expectedKey === "DODO_PAYMENTS_API_KEY"
              ? "DODO_API_KEY"
              : expectedKey]: "test_key_value",
        },
      });
      const content = generateEnvContent(answers);

      expect(content).toContain(expectedLine);
      expect(content).toContain(expectedKey);
    },
  );

  // ─── TEST 2: Sets PAYMENT_PROVIDER, AI_PROVIDER, EMAIL_PROVIDER ─────

  it("sets PAYMENT_PROVIDER, AI_PROVIDER, EMAIL_PROVIDER correctly", () => {
    const answers = makeAnswers({
      paymentProvider: "polar",
      aiProvider: "openai",
      emailProvider: "postmark",
      apiKeys: {
        ...makeAnswers().apiKeys,
        POLAR_ACCESS_TOKEN: "polar_test",
        OPENAI_API_KEY: "sk_test_openai",
        POSTMARK_API_KEY: "pm_test",
      },
    });
    const content = generateEnvContent(answers);

    expect(content).toContain("PAYMENT_PROVIDER=polar");
    expect(content).toContain("AI_PROVIDER=openai");
    expect(content).toContain("EMAIL_PROVIDER=postmark");
  });

  it("sets EMBEDDING_PROVIDER=gemini when AI provider is anthropic", () => {
    const answers = makeAnswers({
      aiProvider: "anthropic",
      apiKeys: {
        ...makeAnswers().apiKeys,
        ANTHROPIC_API_KEY: "sk-ant-test",
      },
    });
    const content = generateEnvContent(answers);

    expect(content).toContain("AI_PROVIDER=anthropic");
    expect(content).toContain("EMBEDDING_PROVIDER=gemini");
  });

  it("sets EMBEDDING_PROVIDER=gemini when AI provider is deepseek", () => {
    const answers = makeAnswers({
      aiProvider: "deepseek",
      apiKeys: {
        ...makeAnswers().apiKeys,
        DEEPSEEK_API_KEY: "sk_test_deepseek",
      },
    });
    const content = generateEnvContent(answers);

    expect(content).toContain("AI_PROVIDER=deepseek");
    expect(content).toContain("EMBEDDING_PROVIDER=gemini");
  });

  // ─── TEST 4: Empty strings for skipped inputs ───────────────────────

  it("produces empty-string values (not undefined) for skipped API key inputs", () => {
    const answers = makeAnswers({
      apiKeys: {}, // All keys skipped
    });
    const content = generateEnvContent(answers);

    // Keys should be present but with empty values (not "undefined")
    expect(content).not.toContain("undefined");

    // Supabase keys should exist with empty value
    expect(content).toContain("NEXT_PUBLIC_SUPABASE_URL=");
    expect(content).toContain("SUPABASE_SECRET_KEY=");
  });

  // ─── Voice toggle ──────────────────────────────────────────────────

  it("includes ELEVENLABS_API_KEY when voice is enabled", () => {
    const answers = makeAnswers({
      voiceEnabled: true,
      apiKeys: {
        ...makeAnswers().apiKeys,
        ELEVENLABS_API_KEY: "eleven_test",
      },
    });
    const content = generateEnvContent(answers);

    expect(content).toContain("ELEVENLABS_API_KEY=eleven_test");
  });

  it("omits ELEVENLABS_API_KEY when voice is disabled", () => {
    const answers = makeAnswers({ voiceEnabled: false });
    const content = generateEnvContent(answers);

    expect(content).not.toContain("ELEVENLABS_API_KEY");
  });

  // ─── Display name and support email ─────────────────────────────────

  it("sets NEXT_PUBLIC_APP_NAME and EMAIL_REPLY_TO from answers", () => {
    const answers = makeAnswers({
      displayName: "My Cool SaaS",
      supportEmail: "cool@example.com",
    });
    const content = generateEnvContent(answers);

    expect(content).toContain("NEXT_PUBLIC_APP_NAME=My Cool SaaS");
    expect(content).toContain("EMAIL_REPLY_TO=cool@example.com");
  });

  // ─── Security secrets ──────────────────────────────────────────────

  it("includes CSRF_SECRET and NEXT_AUTH_SECRET with dev defaults", () => {
    const answers = makeAnswers();
    const content = generateEnvContent(answers);

    expect(content).toContain("CSRF_SECRET=dev_secret_csrf_do_not_use_in_prod");
    expect(content).toContain(
      "NEXT_AUTH_SECRET=dev_secret_next_auth_do_not_use_in_prod",
    );
  });

  // ─── Database URL ──────────────────────────────────────────────────

  it("includes DATABASE_URL placeholder", () => {
    const answers = makeAnswers();
    const content = generateEnvContent(answers);

    expect(content).toContain("DATABASE_URL=");
  });
});

// =============================================================================
// .env.local.example TESTS
// =============================================================================

describe("generateEnvExampleContent", () => {
  // ─── TEST 3: Never writes actual secrets to .env.local.example ──────

  it("never writes actual secret values to .env.local.example", () => {
    const answers = makeAnswers({
      apiKeys: {
        NEXT_PUBLIC_SUPABASE_URL: "https://real-project.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_pub_real_key",
        SUPABASE_SECRET_KEY: "sb_secret_real_key_very_secret",
        STRIPE_SECRET_KEY: "sk_live_real_stripe_key",
        NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "pk_live_real_stripe_key",
        GEMINI_API_KEY: "real_gemini_api_key",
        RESEND_API_KEY: "re_real_resend_key",
        UPSTASH_REDIS_REST_URL: "https://real.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "real_upstash_token",
      },
    });
    const content = generateEnvExampleContent(answers);

    // None of the actual values should appear
    expect(content).not.toContain("sb_pub_real_key");
    expect(content).not.toContain("sb_secret_real_key_very_secret");
    expect(content).not.toContain("sk_live_real_stripe_key");
    expect(content).not.toContain("pk_live_real_stripe_key");
    expect(content).not.toContain("real_gemini_api_key");
    expect(content).not.toContain("re_real_resend_key");
    expect(content).not.toContain("real_upstash_token");

    // Placeholders should be present
    expect(content).toContain("your_");
    expect(content).toContain("_here");
  });

  it("uses placeholder URLs for Supabase in .env.local.example", () => {
    const answers = makeAnswers();
    const content = generateEnvExampleContent(answers);

    expect(content).toContain("https://your-project.supabase.co");
  });
});

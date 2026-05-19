import { describe, expect, it } from "vitest";
import { ensureGeneratedSecrets, generateSecretValue, redactSecretValue } from "../secrets.js";
import type { SetupAnswers } from "../types.js";

// Locks generated app-secret behavior and redacted preview output.
function answers(apiKeys: Record<string, string> = {}): SetupAnswers {
  return {
    projectName: "demo",
    displayName: "Demo",
    emailFrom: "noreply@example.com",
    emailReplyTo: "support@example.com",
    digitalProductsEnabled: false,
    paymentProvider: "stripe",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs",
    analyticsProvider: "mixpanel",
    backgroundJobsProvider: "qstash",
    sentryEnabled: false,
    mockDataEnabled: false,
    apiKeys,
  };
}

describe("setup secrets", () => {
  it("generates production-shaped secret material", () => {
    const secret = generateSecretValue();

    expect(secret).toHaveLength(44);
    expect(secret).not.toContain("dev_secret");
  });

  it("injects missing app secrets without replacing user-provided values", () => {
    const result = ensureGeneratedSecrets(
      answers({ CSRF_SECRET: "existing-csrf-secret" }),
      () => "generated-secret",
    );

    expect(result.apiKeys.CSRF_SECRET).toBe("existing-csrf-secret");
    expect(result.apiKeys.NEXT_AUTH_SECRET).toBe("generated-secret");
  });

  it("redacts secrets while preserving useful shape", () => {
    expect(redactSecretValue("sk_test_1234567890")).toBe("sk_t...7890");
    expect(redactSecretValue("short")).toBe("[redacted]");
    expect(redactSecretValue("")).toBe("");
  });
});

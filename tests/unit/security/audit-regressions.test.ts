/**
 * =============================================================================
 * SECURITY AUDIT REGRESSION TESTS
 * =============================================================================
 *
 * Static policy tests for audit findings that are enforced by configuration or
 * route wiring rather than isolated pure functions.
 * =============================================================================
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path: string): string {
  return readFileSync(join(root, path), "utf8");
}

describe("security audit regressions", () => {
  it("does not exempt authenticated support and upload mutations from CSRF", () => {
    const proxy = read("proxy.ts");

    expect(proxy).not.toContain('"/api/support/"');
    expect(proxy).not.toContain('"/api/upload"');
    expect(proxy).toContain('"/api/support/chat"');
    expect(proxy).toContain('"/api/support/voice"');
    expect(proxy).toContain('"/api/support/transcribe"');
    expect(proxy).toContain('"/api/support/voice/stt"');
  });

  it("uses the active Drizzle AI conversation schema in support conversation routes", () => {
    const listRoute = read("app/api/support/conversations/route.ts");
    const detailRoute = read("app/api/support/conversations/[id]/route.ts");

    expect(listRoute).not.toContain("support_conversations");
    expect(detailRoute).not.toContain("support_conversations");
    expect(listRoute).toContain("aiConversations");
    expect(detailRoute).toContain("aiMessages");
  });

  it("threads effective user identity through oRPC protected context and routers", () => {
    const server = read("lib/rpc/server.ts");
    const userRouter = read("lib/rpc/routers/user.ts");
    const billingRouter = read("lib/rpc/routers/billing.ts");
    const developerRouter = read("lib/rpc/routers/developer.ts");

    expect(server).toContain("getEffectiveUserId");
    expect(server).toContain("effectiveUserId");
    expect(userRouter).toContain("context.user.effectiveUserId");
    expect(billingRouter).toContain("context.user.effectiveUserId");
    expect(developerRouter).toContain("context.user.effectiveUserId");
  });

  it("does not return raw provider or model error messages to clients", () => {
    const webhookHandler = read("lib/payments/webhook-handler.ts");
    const supportChat = read("app/api/support/chat/route.ts");
    const billingActions = read("app/actions/billing.ts");
    const billingRouter = read("lib/rpc/routers/billing.ts");

    expect(webhookHandler).not.toContain("error: result.error");
    expect(supportChat).not.toContain("AI model configuration error:");
    expect(supportChat).not.toContain("${error.message}");
    expect(billingActions).not.toContain("result.error ||");
    expect(billingRouter).not.toContain("result.error ||");
  });

  it("keeps the production no-explicit-any lint guard enabled", () => {
    const eslintConfig = read("eslint.config.mjs");
    const productionRules = eslintConfig.slice(
      0,
      eslintConfig.indexOf('files: ["tests/**/*.{ts,tsx}"]'),
    );

    expect(productionRules).not.toContain('"@typescript-eslint/no-explicit-any": "off"');
    expect(eslintConfig).toContain('"@typescript-eslint/no-explicit-any": "error"');
  });

  it("uses auth before validation in representative server actions", () => {
    const cases = [
      {
        file: "app/actions/billing.ts",
        authNeedle: "const supabase = await createClient();",
        validationNeedle: "billingSchemas.checkout.safeParse(input)",
      },
      {
        file: "app/actions/api-keys.ts",
        authNeedle: "const supabase = await createClient();",
        validationNeedle: "apiKeySchemas.create.safeParse(input)",
      },
      {
        file: "app/actions/projects.ts",
        authNeedle: "const supabase = await createClient();",
        validationNeedle: "projectSchemas.create.safeParse(input)",
      },
      {
        file: "app/actions/onboarding.ts",
        authNeedle: "const user = await requireUser();",
        validationNeedle: "getOnboardingSchemas().completeStep.safeParse(input)",
      },
    ];

    for (const item of cases) {
      const source = read(item.file);
      expect(source.indexOf(item.authNeedle), item.file).toBeGreaterThan(-1);
      expect(source.indexOf(item.validationNeedle), item.file).toBeGreaterThan(-1);
      expect(source.indexOf(item.authNeedle), item.file).toBeLessThan(
        source.indexOf(item.validationNeedle),
      );
    }
  });

  it("adds aspect-ratio-safe inline sizing to audited auth logos", () => {
    const mfa = read("components/auth/forms/mfa-challenge-form.tsx");
    const resetPassword = read("components/auth/forms/reset-password-form.tsx");

    expect(mfa.match(/style=\{\{ width: "auto", height: "auto" \}\}/g)).toHaveLength(2);
    expect(
      resetPassword.match(/style=\{\{ width: "auto", height: "auto" \}\}/g),
    ).toHaveLength(2);
  });
});

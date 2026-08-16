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
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path: string): string {
  return readFileSync(join(root, path), "utf8");
}

describe("security audit regressions", () => {
  it("does not exempt authenticated support and upload mutations from CSRF", () => {
    const proxy = read("proxy.ts");
    const useChat = read("hooks/use-chat.ts");
    const rootLayout = read("app/layout.tsx");
    const csrfExactStart = proxy.indexOf("const CSRF_EXEMPT_EXACT = [");
    const csrfExactEnd = proxy.indexOf("];", csrfExactStart);
    const csrfExactBlock = proxy.slice(csrfExactStart, csrfExactEnd);

    expect(proxy).not.toContain('"/api/support/"');
    expect(proxy).not.toContain('"/api/upload"');
    expect(csrfExactBlock).not.toContain('"/api/support/chat"');
    expect(proxy).toContain('"/api/support/voice"');
    expect(proxy).toContain('"/api/support/transcribe"');
    expect(proxy).toContain('"/api/support/voice/stt"');
    expect(proxy).toContain('pathname === "/api/support/chat" && !user');
    expect(proxy).toContain("isGuestSupportChatRequest");
    expect(proxy).toContain("!isGuestSupportChatRequest");
    expect(useChat).toContain("useOptionalCSRF");
    expect(useChat).toContain(
      "const supportChatFetch = isGuest ? fetch : csrfFetch",
    );
    expect(proxy).toContain('if (user && !pathname.startsWith("/api/"))');
    expect(proxy).toContain("validateCSRFToken(existingCsrf, user.id)");
    expect(rootLayout).toContain("CSRFProvider");
    expect(rootLayout).toContain('get("__csrf_token")');
    expect(rootLayout).toContain("<CSRFProvider token={csrfToken}>");
    expect(rootLayout.indexOf("<CSRFProvider token={csrfToken}>")).toBeLessThan(
      rootLayout.indexOf("<RootProvider"),
    );
  });

  it("keeps public authenticated invite acceptance wired through CSRF", () => {
    const inviteCard = read(
      "components/dashboard/organization/invite-card.tsx",
    );
    const rootLayout = read("app/layout.tsx");
    const acceptRoute = read("app/api/invitations/[token]/accept/route.ts");

    expect(inviteCard).toContain("useOptionalCSRF");
    expect(inviteCard).toContain("csrfFetch");
    expect(inviteCard).toContain("handleAccept");
    expect(inviteCard).toContain(
      "`/api/invitations/${encodeURIComponent(token)}/accept`",
    );
    expect(inviteCard).not.toContain("alert(");
    expect(inviteCard).not.toContain("Accept logic to be implemented");
    expect(inviteCard).toContain('router.push("/dashboard/organization")');
    expect(rootLayout.indexOf("<CSRFProvider token={csrfToken}>")).toBeLessThan(
      rootLayout.indexOf("{children}"),
    );
    expect(acceptRoute).toContain("acceptInvitation(token)");
  });

  it("adds CSRF headers to same-origin browser oRPC calls", () => {
    const rpcClient = read("lib/rpc/client.ts");

    expect(rpcClient).toContain('const CSRF_COOKIE_NAME = "__csrf_token"');
    expect(rpcClient).toContain("getBrowserCSRFToken");
    expect(rpcClient).toContain('"X-CSRF-Token": csrfToken');
    expect(rpcClient).not.toContain(
      'if (typeof window !== "undefined") {\n      return {};',
    );
  });

  it("requires signed impersonation cookies in middleware and server helpers", () => {
    const proxy = read("proxy.ts");
    const impersonation = read("lib/super-admin/impersonation.ts");
    const cookie = read("lib/super-admin/impersonation-cookie.ts");

    expect(proxy).toContain("verifySignedImpersonationCookieValue");
    expect(proxy).not.toContain("JSON.parse(impersonationCookie");
    expect(impersonation).toContain("signImpersonationPayload");
    expect(impersonation).toContain("verifySignedImpersonationCookieValue");
    expect(impersonation).toContain('adminProfile.role !== "super-admin"');
    expect(impersonation).toContain('targetProfile.role === "super-admin"');
    expect(cookie).toContain('createHmac("sha256"');
    expect(cookie).toContain("timingSafeEqual");
  });

  it("uses the shared client-IP utility instead of raw forwarded headers in middleware", () => {
    const proxy = read("proxy.ts");
    const rateLimit = read("lib/ratelimit/with-rate-limit.ts");

    expect(proxy).toContain("getClientIp(request)");
    expect(proxy).not.toContain('headers.get("x-forwarded-for")');
    expect(proxy).not.toContain('headers.get("cf-connecting-ip")');
    expect(rateLimit).toContain("getClientIp(request");
    expect(rateLimit).not.toContain('headers.get("x-real-ip")');
    expect(rateLimit).not.toContain('headers.get("x-forwarded-for")');
  });

  it("keeps proxy header trust explicit and documented", () => {
    const utils = read("lib/utils.ts");
    const envExample = read(".env.example");

    expect(utils).toContain("TRUST_PROXY_HEADERS");
    expect(utils).toContain("shouldTrustProxyHeaders");
    expect(envExample).toContain('TRUST_PROXY_HEADERS="false"');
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

  it("aligns REST billing routes with effective user identity", () => {
    const checkoutRoute = read("app/api/billing/checkout/route.ts");
    const portalRoute = read("app/api/billing/portal/route.ts");
    const cancelRoute = read("app/api/billing/cancel/route.ts");
    const subscriptionRoute = read("app/api/billing/subscription/route.ts");

    for (const source of [
      checkoutRoute,
      portalRoute,
      cancelRoute,
      subscriptionRoute,
    ]) {
      expect(source).toContain("getEffectiveUserId");
      expect(source).toContain("effectiveUserId");
      expect(source).not.toContain("eq(profiles.id, user.id)");
    }
  });

  it("uses provider subscription ID for oRPC billing subscription lookup", () => {
    const billingRouter = read("lib/rpc/routers/billing.ts");

    expect(billingRouter).toContain(
      "eq(subscriptions.providerSubscriptionId, profile.subscriptionId)",
    );
    expect(billingRouter).not.toContain(
      "eq(subscriptions.id, profile.subscriptionId)",
    );
  });

  it("guards Murf generated audio downloads with SSRF URL sanitization", () => {
    const murfProvider = read("lib/voice/providers/murf.ts");

    expect(murfProvider).toContain("sanitizeUrl");
    expect(murfProvider).toContain(
      "const safeAudioUrl = sanitizeUrl(data.audioFile)",
    );
    expect(murfProvider).toContain("fetch(safeAudioUrl)");
    expect(murfProvider).not.toContain("fetch(data.audioFile)");
  });

  it("does not expose public voice validation internals", () => {
    const voiceRoute = read("app/api/support/voice/route.ts");
    const sttRoute = read("app/api/support/voice/stt/route.ts");

    expect(voiceRoute).not.toContain("details: parsed.error.flatten()");
    expect(sttRoute).not.toContain("details: optionsParsed.error.flatten()");
  });

  it("does not return Zod validation internals from API and action surfaces", () => {
    const sources = [
      read("app/api/user/profile/route.ts"),
      read("app/api/user/onboarding/route.ts"),
      read("app/api/support/conversations/route.ts"),
      read("app/api/support/conversations/[id]/route.ts"),
      read("app/api/developer/keys/route.ts"),
      read("app/api/developer/keys/[id]/route.ts"),
      read("app/api/super-admin/legal/route.ts"),
      read("app/api/super-admin/knowledge-base/route.ts"),
      read("app/api/super-admin/conversations/[id]/route.ts"),
      read("app/api/super-admin/blog/route.ts"),
      read("app/api/super-admin/blog/[id]/route.ts"),
      read("app/api/super-admin/blog-categories/route.ts"),
      read("app/api/super-admin/blog-categories/[id]/route.ts"),
      read("app/actions/api-keys.ts"),
    ];

    for (const source of sources) {
      expect(source).not.toContain("details: parsed.error.flatten()");
    }
  });

  it("keeps raw backend failure messages out of launch-critical user toasts", () => {
    const checkoutModal = read(
      "components/marketing/interactive/guest-checkout-modal.tsx",
    );
    const loginForm = read("components/auth/forms/login-form.tsx");

    expect(checkoutModal).not.toContain(
      "toast.error(error instanceof Error ? error.message",
    );
    expect(checkoutModal).toContain('toast.error(t("errors.error"))');
    expect(loginForm).not.toContain("toast.error(message)");
    expect(loginForm).toContain('toast.error(t("passkeyFailed"))');
  });

  it("keeps product checkout off unauthenticated email-to-profile binding", () => {
    const productCheckout = read("app/api/billing/product-checkout/route.ts");

    expect(productCheckout).not.toContain("listUsers");
    expect(productCheckout).not.toContain("eq(profiles.email, guestEmail)");
    expect(productCheckout).toContain("eq(profiles.id, userId)");
  });

  it("defers guest checkout user provisioning until verified webhooks", () => {
    const guestCheckout = read("app/api/billing/guest-checkout/route.ts");
    const productCheckout = read("app/api/billing/product-checkout/route.ts");
    const dbSync = read("lib/payments/db-sync.ts");

    for (const source of [guestCheckout, productCheckout]) {
      expect(source).not.toContain("auth.admin.createUser");
      expect(source).not.toContain("sendPasswordResetEmail");
      expect(source).not.toContain("generateLink");
      expect(source).not.toContain("existingProfile");
    }

    expect(guestCheckout).toContain('guestCheckout: "subscription"');
    expect(productCheckout).toContain('guestCheckout: "product"');
    expect(dbSync).toContain("export async function resolveCheckoutUserId");
    expect(dbSync).toContain('metadata?.guestCheckout !== "subscription"');
    expect(dbSync).toContain("auth.admin.createUser");
  });

  it("keeps public oRPC health output aggregate-only", () => {
    const healthRouter = read("lib/rpc/routers/health.ts");

    expect(healthRouter).toContain("PublicHealthResponseSchema");
    expect(healthRouter).toContain("DetailedHealthResponseSchema");
    expect(healthRouter).toContain(
      "export const details = superAdminProcedure",
    );
    expect(healthRouter).toContain("export const get = publicProcedure");
    expect(healthRouter).toContain("const { dependencies: _dependencies");
    expect(healthRouter).not.toContain("database: checkDatabaseHealth");
    expect(healthRouter).not.toContain(
      "publicProcedure\n  .output(DetailedHealthResponseSchema)",
    );
  });

  it("enforces chart ResponsiveContainer zero-dimension guards", () => {
    const chart = read("components/ui/chart.tsx");
    const overviewChart = read(
      "components/dashboard/charts/overview-chart.tsx",
    );
    const activityChart = read(
      "components/dashboard/charts/activity-chart.tsx",
    );

    for (const source of [chart, overviewChart, activityChart]) {
      expect(source).toContain("minWidth={0}");
      expect(source).toContain("minHeight={0}");
      expect(source).not.toContain("minWidth={100}");
    }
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

    expect(productionRules).not.toContain(
      '"@typescript-eslint/no-explicit-any": "off"',
    );
    expect(eslintConfig).toContain(
      '"@typescript-eslint/no-explicit-any": "error"',
    );
  });

  it("runs setup-wizard type-checking from the root type-check gate", () => {
    const packageJson = JSON.parse(read("package.json")) as {
      scripts: Record<string, string>;
    };
    const runnerPath = "tools/type-check.mjs";
    const runner = read(runnerPath);

    expect(packageJson.scripts["type-check"]).toBe("node tools/type-check.mjs");
    expect(existsSync(join(root, runnerPath))).toBe(true);
    expect(existsSync(join(root, "scripts/type-check.mjs"))).toBe(false);
    expect(packageJson.scripts["type-check"]).not.toContain("&&");
    expect(runner).toContain("type-check:app");
    expect(runner).toContain("type-check:setup-wizard");
  });

  it("keeps root package scripts PowerShell-safe by avoiding shell chaining", () => {
    const packageJson = JSON.parse(read("package.json")) as {
      scripts: Record<string, string>;
    };

    for (const [name, script] of Object.entries(packageJson.scripts)) {
      expect(script, name).not.toContain("&&");
    }
    expect(packageJson.scripts["setup-wizard"]).toBe(
      "node packages/setup-wizard/launcher.mjs",
    );
  });

  it("keeps setup-wizard launcher package-local and safe on Windows Node 24", () => {
    const launcherPath = "packages/setup-wizard/launcher.mjs";
    const launcher = read(launcherPath);

    expect(existsSync(join(root, launcherPath))).toBe(true);

    expect(launcher).toContain("process.env.npm_execpath");
    expect(launcher).toContain("process.execPath");
    expect(launcher).not.toContain('"npm.cmd"');
    expect(launcher).toContain(
      "collectForwardedArgs(argv = process.argv.slice(2)",
    );
    expect(launcher).toContain("...forwardedArgs");
    expect(launcher).toContain("delete childEnv[key]");
  });

  it("keeps local script audits in sync with the locale tree", () => {
    const missingKeys = read("scripts/find-missing-locale-keys.ts");
    const missingTranslations = read("scripts/find-missing-translations.ts");

    for (const source of [missingKeys, missingTranslations]) {
      expect(source).toContain("discoverLocaleModules");
      expect(source).not.toContain('"admin"');
      expect(source).not.toContain("SUB_MODULES");
    }

    expect(missingKeys).toContain("rich|markup|raw");
    expect(missingKeys).toContain("Promise\\.all");
  });

  it("keeps local script output ASCII-safe and placeholder checks explicit", () => {
    const scripts = [
      read("scripts/find-missing-locale-keys.ts"),
      read("scripts/find-missing-translations.ts"),
      read("scripts/security-config-check.ts"),
    ];

    for (const source of scripts) {
      expect(source).not.toMatch(/[\u00e2\u00f0\ufffd]/);
    }

    const securityConfigCheck = scripts[2];
    expect(securityConfigCheck).toContain("PLACEHOLDER_PATTERNS");
    expect(securityConfigCheck).toContain("isProductionUrl");
    expect(securityConfigCheck).toContain("new URL");
  });

  it("keeps dependency vulnerability and SBOM gates explicit in CI", () => {
    const packageJson = JSON.parse(read("package.json")) as {
      scripts: Record<string, string>;
    };
    const ci = read(".github/workflows/ci.yml");

    expect(packageJson.scripts["security:audit"]).toBe(
      "npm audit --omit=dev --audit-level=high",
    );
    expect(packageJson.scripts["sbom"]).toBe(
      "cyclonedx-npm --output-file sbom.json --output-reproducible --ignore-npm-errors",
    );
    expect(ci).toContain("npm run security:audit");
    expect(ci).toContain("npm run sbom");
    expect(ci).not.toContain("npx -y @cyclonedx/cyclonedx-npm");
  });

  it("accepts organization invitations inside a database transaction", () => {
    const invitations = read("app/actions/organization/invitations.ts");
    const acceptStart = invitations.indexOf(
      "export async function acceptInvitation",
    );
    const acceptSource = invitations.slice(acceptStart);

    expect(acceptSource).toContain("db.transaction");
    expect(acceptSource).toContain('isolationLevel: "serializable"');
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
        validationNeedle:
          "getOnboardingSchemas().completeStep.safeParse(input)",
      },
    ];

    for (const item of cases) {
      const source = read(item.file);
      expect(source.indexOf(item.authNeedle), item.file).toBeGreaterThan(-1);
      expect(source.indexOf(item.validationNeedle), item.file).toBeGreaterThan(
        -1,
      );
      expect(source.indexOf(item.authNeedle), item.file).toBeLessThan(
        source.indexOf(item.validationNeedle),
      );
    }
  });

  it("adds aspect-ratio-safe inline sizing to audited auth logos", () => {
    const mfa = read("components/auth/forms/mfa-challenge-form.tsx");
    const resetPassword = read("components/auth/forms/reset-password-form.tsx");

    expect(
      mfa.match(/style=\{\{ width: "auto", height: "auto" \}\}/g),
    ).toHaveLength(2);
    expect(
      resetPassword.match(/style=\{\{ width: "auto", height: "auto" \}\}/g),
    ).toHaveLength(2);
  });
});

/**
 * =============================================================================
 * .ENV FILE GENERATOR
 * =============================================================================
 *
 * Pure functions that produce .env.local content.
 * File writing is idempotent — detects existing files, offers backup/merge/
 * overwrite, and supports --dry-run for preview-only mode.
 *
 * =============================================================================
 */

import type { SetupAnswers, WriteEnvOptions } from "./types.js";
import type { EmailProvider, AiProvider } from "./types.js";
import type { ConflictAction } from "./messages.js";
import { ORGS_PATCH_NOTE } from "./messages.js";
import { FileSystemError } from "./errors.js";
import { mergeEnvContent } from "./env-parser.js";
import { isSensitiveEnvKey, redactSecretValue } from "./secrets.js";
import {
  writeFileSync,
  mkdirSync,
  existsSync,
  readFileSync,
  copyFileSync,
} from "node:fs";
import { join } from "node:path";

interface EnvLine {
  comment?: string;
  key?: string;
  value?: string;
  blank?: boolean;
}

function buildEnvLines(answers: SetupAnswers): EnvLine[] {
  const k = (key: string): string => {
    return answers.apiKeys[key] ?? "";
  };

  const lines: EnvLine[] = [];

  // ─── APPLICATION ──────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " APPLICATION" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ key: "NEXT_PUBLIC_APP_URL", value: "http://localhost:3000" });
  lines.push({ key: "NEXT_PUBLIC_APP_NAME", value: answers.displayName });
  lines.push({ blank: true });

  // ─── SECURITY ───────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " SECURITY" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({
    comment: " Generate strong secrets for production: openssl rand -base64 32",
  });
  lines.push({
    key: "CSRF_SECRET",
    value: k("CSRF_SECRET") || "dev_secret_csrf_do_not_use_in_prod",
  });
  lines.push({
    key: "NEXT_AUTH_SECRET",
    value: k("NEXT_AUTH_SECRET") || "dev_secret_next_auth_do_not_use_in_prod",
  });
  lines.push({
    comment:
      " Trust proxy headers only when ingress strips untrusted client IPs.",
  });
  lines.push({ key: "TRUST_PROXY_HEADERS", value: k("TRUST_PROXY_HEADERS") });
  lines.push({ blank: true });

  // ─── ENVIRONMENT ──────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " ENVIRONMENT" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ key: "NODE_ENV", value: "development" });
  lines.push({
    comment:
      " Enables dashboard/demo mock fallbacks. Keep false for production.",
  });
  lines.push({
    key: "NEXT_PUBLIC_USE_MOCK_DATA",
    value: answers.mockDataEnabled ? "true" : "false",
  });
  lines.push({ blank: true });

  // ─── SUPABASE ─────────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " SUPABASE" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({
    key: "NEXT_PUBLIC_SUPABASE_URL",
    value: k("NEXT_PUBLIC_SUPABASE_URL"),
  });
  lines.push({
    key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    value: k("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
  });
  lines.push({ key: "SUPABASE_SECRET_KEY", value: k("SUPABASE_SECRET_KEY") });
  lines.push({ blank: true });

  // ─── DATABASE ─────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " DATABASE" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({
    comment:
      " Get from: Supabase Project Dashboard > Connect > ORM > Drizzle > Copy the DATABASE_URL.",
  });
  lines.push({ key: "DATABASE_URL", value: k("DATABASE_URL") });
  lines.push({ blank: true });

  // ─── PAYMENT PROVIDER ────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " PAYMENT PROVIDER" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ key: "PAYMENT_PROVIDER", value: answers.paymentProvider });

  switch (answers.paymentProvider) {
    case "stripe":
      lines.push({ key: "STRIPE_SECRET_KEY", value: k("STRIPE_SECRET_KEY") });
      lines.push({
        key: "STRIPE_PUBLISHABLE_KEY",
        value: k("STRIPE_PUBLISHABLE_KEY"),
      });
      lines.push({
        comment: " Add webhook secret and price IDs from your Stripe dashboard",
      });
      lines.push({ key: "STRIPE_WEBHOOK_SECRET", value: "" });
      lines.push({ key: "STRIPE_TIER_TWO_MONTHLY_PRICE_ID", value: "" });
      lines.push({ key: "STRIPE_TIER_TWO_YEARLY_PRICE_ID", value: "" });
      lines.push({ key: "STRIPE_TIER_TWO_LIFETIME_PRICE_ID", value: "" });
      lines.push({ key: "STRIPE_TIER_THREE_MONTHLY_PRICE_ID", value: "" });
      lines.push({ key: "STRIPE_TIER_THREE_YEARLY_PRICE_ID", value: "" });
      lines.push({ key: "STRIPE_TIER_THREE_LIFETIME_PRICE_ID", value: "" });
      break;
    case "polar":
      lines.push({ key: "POLAR_API_KEY", value: k("POLAR_API_KEY") });
      lines.push({ key: "POLAR_ENVIRONMENT", value: "sandbox" });
      lines.push({ key: "POLAR_WEBHOOK_SECRET", value: "" });
      lines.push({ key: "POLAR_ORGANIZATION_ID", value: "" });
      lines.push({ key: "POLAR_TIER_TWO_MONTHLY_PRODUCT_ID", value: "" });
      lines.push({ key: "POLAR_TIER_TWO_YEARLY_PRODUCT_ID", value: "" });
      lines.push({ key: "POLAR_TIER_TWO_LIFETIME_PRODUCT_ID", value: "" });
      lines.push({ key: "POLAR_TIER_THREE_MONTHLY_PRODUCT_ID", value: "" });
      lines.push({ key: "POLAR_TIER_THREE_YEARLY_PRODUCT_ID", value: "" });
      lines.push({ key: "POLAR_TIER_THREE_LIFETIME_PRODUCT_ID", value: "" });
      break;
    case "lemon-squeezy":
      lines.push({
        key: "LEMONSQUEEZY_API_KEY",
        value: k("LEMONSQUEEZY_API_KEY"),
      });
      lines.push({
        key: "LEMONSQUEEZY_STORE_ID",
        value: k("LEMONSQUEEZY_STORE_ID"),
      });
      lines.push({ key: "LEMONSQUEEZY_TEST_MODE", value: "true" });
      lines.push({ key: "LEMONSQUEEZY_WEBHOOK_SECRET", value: "" });
      lines.push({
        key: "LEMONSQUEEZY_TIER_TWO_MONTHLY_VARIANT_ID",
        value: "",
      });
      lines.push({ key: "LEMONSQUEEZY_TIER_TWO_YEARLY_VARIANT_ID", value: "" });
      lines.push({
        key: "LEMONSQUEEZY_TIER_TWO_LIFETIME_VARIANT_ID",
        value: "",
      });
      lines.push({
        key: "LEMONSQUEEZY_TIER_THREE_MONTHLY_VARIANT_ID",
        value: "",
      });
      lines.push({
        key: "LEMONSQUEEZY_TIER_THREE_YEARLY_VARIANT_ID",
        value: "",
      });
      lines.push({
        key: "LEMONSQUEEZY_TIER_THREE_LIFETIME_VARIANT_ID",
        value: "",
      });
      break;
    case "dodo":
      lines.push({ key: "DODO_API_KEY", value: k("DODO_API_KEY") });
      lines.push({ key: "DODO_ENVIRONMENT", value: "test_mode" });
      lines.push({ key: "DODO_WEBHOOK_SECRET", value: "" });
      lines.push({ key: "DODO_TIER_TWO_MONTHLY_PRODUCT_ID", value: "" });
      lines.push({ key: "DODO_TIER_TWO_YEARLY_PRODUCT_ID", value: "" });
      lines.push({ key: "DODO_TIER_TWO_LIFETIME_PRODUCT_ID", value: "" });
      lines.push({ key: "DODO_TIER_THREE_MONTHLY_PRODUCT_ID", value: "" });
      lines.push({ key: "DODO_TIER_THREE_YEARLY_PRODUCT_ID", value: "" });
      lines.push({ key: "DODO_TIER_THREE_LIFETIME_PRODUCT_ID", value: "" });
      break;
    case "creem":
      lines.push({ key: "CREEM_API_KEY", value: k("CREEM_API_KEY") });
      lines.push({ key: "CREEM_TEST_MODE", value: "true" });
      lines.push({ key: "CREEM_WEBHOOK_SECRET", value: "" });
      lines.push({ key: "CREEM_TIER_TWO_MONTHLY_PRODUCT_ID", value: "" });
      lines.push({ key: "CREEM_TIER_TWO_YEARLY_PRODUCT_ID", value: "" });
      lines.push({ key: "CREEM_TIER_TWO_LIFETIME_PRODUCT_ID", value: "" });
      lines.push({ key: "CREEM_TIER_THREE_MONTHLY_PRODUCT_ID", value: "" });
      lines.push({ key: "CREEM_TIER_THREE_YEARLY_PRODUCT_ID", value: "" });
      lines.push({ key: "CREEM_TIER_THREE_LIFETIME_PRODUCT_ID", value: "" });
      break;
  }
  lines.push({ blank: true });

  if (answers.digitalProductsEnabled) {
    // ─── DIGITAL PRODUCTS ────────────────────────────────────────────────
    lines.push({
      comment:
        "==============================================================================",
    });
    lines.push({ comment: " DIGITAL PRODUCTS (One-time purchases)" });
    lines.push({
      comment:
        "==============================================================================",
    });
    lines.push({
      comment:
        " Price/Product IDs for digital products — set for your ACTIVE provider only.",
    });

    switch (answers.paymentProvider) {
      case "stripe":
        lines.push({ key: "STRIPE_FIRST_DIGI_PRODUCT_PRICE_ID", value: "" });
        lines.push({ key: "STRIPE_SECOND_DIGI_PRODUCT_ID", value: "" });
        break;
      case "polar":
        lines.push({ key: "POLAR_FIRST_DIGI_PRODUCT_ID", value: "" });
        lines.push({ key: "POLAR_SECOND_DIGI_PRODUCT_ID", value: "" });
        break;
      case "lemon-squeezy":
        lines.push({ key: "LEMONSQUEEZY_FIRST_DIGI_PRODUCT_ID", value: "" });
        lines.push({ key: "LEMONSQUEEZY_SECOND_DIGI_PRODUCT_ID", value: "" });
        break;
      case "dodo":
        lines.push({ key: "DODO_FIRST_DIGI_PRODUCT_ID", value: "" });
        lines.push({ key: "DODO_SECOND_DIGI_PRODUCT_ID", value: "" });
        break;
      case "creem":
        lines.push({ key: "CREEM_FIRST_DIGI_PRODUCT_ID", value: "" });
        lines.push({ key: "CREEM_SECOND_DIGI_PRODUCT_ID", value: "" });
        break;
    }
    lines.push({ blank: true });
  }

  // ─── EMAIL PROVIDER ──────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " EMAIL PROVIDER" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ key: "EMAIL_PROVIDER", value: answers.emailProvider });

  const emailKeyMap: Record<EmailProvider, string> = {
    resend: "RESEND_API_KEY",
    postmark: "POSTMARK_API_KEY",
    sendgrid: "SENDGRID_API_KEY",
    brevo: "BREVO_API_KEY",
  };
  lines.push({
    key: emailKeyMap[answers.emailProvider],
    value: k(emailKeyMap[answers.emailProvider]),
  });
  lines.push({
    key: "EMAIL_FROM_NAME",
    value: answers.displayName,
  });
  lines.push({ key: "EMAIL_FROM", value: answers.emailFrom });
  lines.push({ key: "EMAIL_REPLY_TO", value: answers.emailReplyTo });
  lines.push({ key: "PUBLIC_SUPPORT_EMAIL", value: answers.emailReplyTo });
  lines.push({ key: "SECURITY_ALERT_EMAIL", value: "" });
  lines.push({ blank: true });

  // ─── AI PROVIDER ─────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " AI SERVICES" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ key: "AI_PROVIDER", value: answers.aiProvider });

  // Embedding provider: anthropic/deepseek need a separate embedding provider
  if (answers.aiProvider === "anthropic" || answers.aiProvider === "deepseek") {
    lines.push({ key: "EMBEDDING_PROVIDER", value: "gemini" });
  } else {
    lines.push({ key: "EMBEDDING_PROVIDER", value: answers.aiProvider });
  }

  const aiKeyMap: Record<AiProvider, string> = {
    gemini: "GEMINI_API_KEY",
    openai: "OPENAI_API_KEY",
    anthropic: "ANTHROPIC_API_KEY",
    deepseek: "DEEPSEEK_API_KEY",
  };
  lines.push({
    key: aiKeyMap[answers.aiProvider],
    value: k(aiKeyMap[answers.aiProvider]),
  });

  if (answers.aiProvider === "openai") {
    lines.push({ key: "OPENAI_MODEL", value: "gpt-5-mini-2025-08-07" });
  } else if (answers.aiProvider === "anthropic") {
    lines.push({ key: "ANTHROPIC_MODEL", value: "claude-sonnet-4-6" });
  } else if (answers.aiProvider === "deepseek") {
    lines.push({ key: "DEEPSEEK_MODEL", value: "deepseek-v4-flash" });
  }

  if (answers.voiceEnabled) {
    lines.push({ blank: true });
    lines.push({
      comment:
        "==============================================================================",
    });
    lines.push({ comment: " VOICE PROVIDER" });
    lines.push({
      comment:
        "==============================================================================",
    });
    lines.push({ key: "VOICE_PROVIDER", value: answers.voiceProvider });

    if (answers.voiceProvider === "murf") {
      lines.push({ key: "MURFAI_API_KEY", value: k("MURFAI_API_KEY") });
    } else {
      lines.push({ key: "ELEVENLABS_API_KEY", value: k("ELEVENLABS_API_KEY") });
    }
  }
  lines.push({ blank: true });

  // ─── ANALYTICS ────────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " ANALYTICS (Universal Adapter)" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({
    comment:
      " Provider: datafast | google | mixpanel | posthog | plausible | pirsch | umami | vercel | vemetric",
  });
  lines.push({
    key: "NEXT_EXTERNAL_ANALYTICS_PROVIDER",
    value: answers.analyticsProvider,
  });
  lines.push({ blank: true });

  switch (answers.analyticsProvider) {
    case "google":
      lines.push({
        comment: " Google Analytics (GA4) — https://analytics.google.com",
      });
      lines.push({
        key: "NEXT_PUBLIC_GA_MEASUREMENT_ID",
        value: k("NEXT_PUBLIC_GA_MEASUREMENT_ID"),
      });
      break;
    case "datafast":
      lines.push({ comment: " DataFast — https://datafa.st/dashboard" });
      lines.push({
        key: "NEXT_PUBLIC_DATAFAST_WEBSITE_ID",
        value: k("NEXT_PUBLIC_DATAFAST_WEBSITE_ID"),
      });
      lines.push({
        key: "NEXT_PUBLIC_DATAFAST_DOMAIN",
        value: k("NEXT_PUBLIC_DATAFAST_DOMAIN"),
      });
      break;
    case "mixpanel":
      lines.push({ comment: " Mixpanel — https://mixpanel.com/settings" });
      lines.push({
        key: "NEXT_PUBLIC_MIXPANEL_TOKEN",
        value: k("NEXT_PUBLIC_MIXPANEL_TOKEN"),
      });
      break;
    case "posthog":
      lines.push({
        comment: " PostHog — https://app.posthog.com/project/settings",
      });
      lines.push({
        key: "NEXT_PUBLIC_POSTHOG_KEY",
        value: k("NEXT_PUBLIC_POSTHOG_KEY"),
      });
      lines.push({
        key: "NEXT_PUBLIC_POSTHOG_HOST",
        value: k("NEXT_PUBLIC_POSTHOG_HOST"),
      });
      break;
    case "plausible":
      lines.push({ comment: " Plausible — https://plausible.io/sites" });
      lines.push({
        key: "NEXT_PUBLIC_PLAUSIBLE_DOMAIN",
        value: k("NEXT_PUBLIC_PLAUSIBLE_DOMAIN"),
      });
      break;
    case "pirsch":
      lines.push({ comment: " Pirsch — https://pirsch.io" });
      lines.push({
        key: "NEXT_PUBLIC_PIRSCH_CODE",
        value: k("NEXT_PUBLIC_PIRSCH_CODE"),
      });
      break;
    case "umami":
      lines.push({
        comment: " Umami — https://umami.is (self-hosted or cloud)",
      });
      lines.push({
        key: "NEXT_PUBLIC_UMAMI_WEBSITE_ID",
        value: k("NEXT_PUBLIC_UMAMI_WEBSITE_ID"),
      });
      lines.push({
        key: "NEXT_PUBLIC_UMAMI_HOST",
        value: k("NEXT_PUBLIC_UMAMI_HOST"),
      });
      break;
    case "vercel":
      lines.push({
        comment:
          " Vercel Analytics — auto-detected on Vercel, no env vars needed",
      });
      break;
    case "vemetric":
      lines.push({ comment: " Vemetric — https://vemetric.com" });
      lines.push({
        key: "NEXT_PUBLIC_VEMETRIC_TOKEN",
        value: k("NEXT_PUBLIC_VEMETRIC_TOKEN"),
      });
      break;
  }
  lines.push({ blank: true });

  // ─── BACKGROUND JOBS PROVIDER ─────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " BACKGROUND JOBS PROVIDER (Universal Adapter)" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({
    comment: " Provider: qstash | trigger",
  });
  lines.push({
    key: "BACKGROUND_JOBS_PROVIDER",
    value: answers.backgroundJobsProvider,
  });
  lines.push({ blank: true });

  if (answers.backgroundJobsProvider === "qstash") {
    lines.push({ comment: " QStash — https://console.upstash.com/qstash" });
    lines.push({ key: "QSTASH_TOKEN", value: k("QSTASH_TOKEN") });
    lines.push({
      key: "QSTASH_CURRENT_SIGNING_KEY",
      value: k("QSTASH_CURRENT_SIGNING_KEY"),
    });
    lines.push({
      key: "QSTASH_NEXT_SIGNING_KEY",
      value: k("QSTASH_NEXT_SIGNING_KEY"),
    });
  } else {
    lines.push({ comment: " Trigger.dev — https://cloud.trigger.dev" });
    lines.push({ key: "TRIGGER_SECRET_KEY", value: k("TRIGGER_SECRET_KEY") });
    lines.push({ key: "TRIGGER_PROJECT_ID", value: k("TRIGGER_PROJECT_ID") });
  }
  lines.push({ blank: true });

  // ─── UPSTASH REDIS ────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " UPSTASH REDIS (Rate Limiting)" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({
    comment:
      " Optional — used for rate limiting, independent of BG jobs provider",
  });
  lines.push({
    key: "UPSTASH_REDIS_REST_URL",
    value: k("UPSTASH_REDIS_REST_URL"),
  });
  lines.push({
    key: "UPSTASH_REDIS_REST_TOKEN",
    value: k("UPSTASH_REDIS_REST_TOKEN"),
  });
  lines.push({ blank: true });

  // ─── SENTRY ───────────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " SENTRY (Error Monitoring & Performance)" });
  lines.push({
    comment:
      "==============================================================================",
  });
  if (answers.sentryEnabled) {
    lines.push({ key: "SENTRY_DSN", value: k("SENTRY_DSN") });
    lines.push({ key: "NEXT_PUBLIC_SENTRY_DSN", value: k("SENTRY_DSN") });
    lines.push({ key: "SENTRY_AUTH_TOKEN", value: k("SENTRY_AUTH_TOKEN") });
    lines.push({ key: "SENTRY_ORG", value: k("SENTRY_ORG") });
    lines.push({ key: "SENTRY_PROJECT", value: k("SENTRY_PROJECT") });
    lines.push({ key: "SENTRY_SEND_PII", value: "false" });
    lines.push({ key: "NEXT_PUBLIC_SENTRY_SEND_PII", value: "false" });
    lines.push({ key: "NEXT_PUBLIC_SENTRY_REPLAY_ENABLED", value: "false" });
  } else {
    lines.push({ comment: " Get DSN from: https://sentry.io" });
    lines.push({ comment: " SENTRY_DSN=" });
    lines.push({ comment: " NEXT_PUBLIC_SENTRY_DSN=" });
    lines.push({ comment: " SENTRY_AUTH_TOKEN=" });
    lines.push({ comment: " SENTRY_ORG=" });
    lines.push({ comment: " SENTRY_PROJECT=" });
    lines.push({ comment: " SENTRY_SEND_PII=false" });
    lines.push({ comment: " NEXT_PUBLIC_SENTRY_SEND_PII=false" });
    lines.push({ comment: " NEXT_PUBLIC_SENTRY_REPLAY_ENABLED=false" });
  }
  lines.push({ blank: true });

  // ─── E2E TESTING ──────────────────────────────────────────────────────
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({ comment: " END-TO-END TESTING (Playwright)" });
  lines.push({
    comment:
      "==============================================================================",
  });
  lines.push({
    comment:
      " For tests/e2e tests, supply existing confirmed credentials to skip auto-signup",
  });
  lines.push({ key: "TEST_USER_EMAIL", value: "" });
  lines.push({ key: "TEST_USER_PASSWORD", value: "" });
  lines.push({ blank: true });

  return lines;
}

// =============================================================================
// SERIALIZER
// =============================================================================

/**
 * Escape a value for safe inclusion inside double-quoted .env strings.
 *
 * Go-based env parsers (gotenv / godotenv, used by Supabase CLI) interpret
 * escape sequences inside double-quoted values. Without escaping, a literal
 * backslash in a password or API key (e.g. `p@ss\word`) would be interpreted
 * as the start of an escape sequence, causing parse failures like:
 *   "unexpected character '\' in variable name"
 */
function escapeEnvValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\") // backslash → escaped backslash (must be first)
    .replace(/"/g, '\\"') // double quote → escaped double quote
    .replace(/\n/g, "\\n") // newline → escaped newline
    .replace(/\r/g, "\\r"); // carriage return → escaped CR
}

function serializeEnvLines(lines: EnvLine[]): string {
  return lines
    .map((line) => {
      if (line.blank) return "";
      if (line.comment != null) return `# ${line.comment}`;
      if (line.key != null)
        return `${line.key}="${escapeEnvValue(line.value ?? "")}"`;
      return "";
    })
    .join("\n");
}

// =============================================================================
// PUBLIC API — CONTENT GENERATORS (PURE)
// =============================================================================

/** Generate the content of .env.local */
export function generateEnvContent(answers: SetupAnswers): string {
  const lines = buildEnvLines(answers);
  return serializeEnvLines(lines);
}

/** Generate the organizations-disabled patch note */
export function generateOrgsPatch(): string {
  return [
    "// lib/config/app.ts — set organizations to false",
    "// Find this line:",
    "//   organizations: true,",
    "// Replace with:",
    "//   organizations: false,",
    "",
    ORGS_PATCH_NOTE,
  ].join("\n");
}

// =============================================================================
// PUBLIC API — FILE WRITER (IDEMPOTENT)
// =============================================================================

export interface WriteResult {
  filesWritten: string[];
  backedUp: string[];
  merged: string[];
  skipped: string[];
}

export interface EnvWritePlanEntry {
  file: string;
  action: "create" | "overwrite" | "merge" | "backup" | "skip";
  reason: string;
}

export interface EnvWritePlan {
  entries: EnvWritePlanEntry[];
  redactedEnvContent: string;
}

export function redactEnvContent(content: string): string {
  return content
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;

      const eqIndex = line.indexOf("=");
      if (eqIndex === -1) return line;

      const key = line.slice(0, eqIndex).trim();
      const value = line.slice(eqIndex + 1);
      if (!isSensitiveEnvKey(key)) return line;

      return `${line.slice(0, eqIndex + 1)}${redactSecretValue(value)}`;
    })
    .join("\n");
}

export function planEnvWrites(
  projectDir: string,
  answers: SetupAnswers,
  options: WriteEnvOptions = {},
  conflictAction?: ConflictAction,
): EnvWritePlan {
  const envPath = join(projectDir, ".env.local");
  const action = existsSync(envPath)
    ? (conflictAction ?? (options.overwrite ? "overwrite" : "skip"))
    : "create";

  const entries: EnvWritePlanEntry[] = [
    {
      file: ".env.local",
      action: action === "abort" ? "skip" : action,
      reason: existsSync(envPath)
        ? ".env.local already exists."
        : ".env.local will be created.",
    },
  ];

  if (!answers.orgsEnabled) {
    entries.push({
      file: "lib/config/app.ts.patch",
      action: "create",
      reason: "Organizations disabled; manual config patch is required.",
    });
  }

  return {
    entries,
    redactedEnvContent: redactEnvContent(generateEnvContent(answers)),
  };
}

/**
 * Write all generated files to the project directory.
 *
 * Idempotency behavior:
 *  - dryRun: returns content info without writing
 *  - overwrite: replaces existing files
 *  - merge: detects existing .env.local, merges intelligently
 *  - backup: copies existing to .env.local.backup.{timestamp}
 */
export function writeEnvFiles(
  projectDir: string,
  answers: SetupAnswers,
  options: WriteEnvOptions = {},
  conflictAction?: ConflictAction,
): WriteResult {
  const result: WriteResult = {
    filesWritten: [],
    backedUp: [],
    merged: [],
    skipped: [],
  };

  if (options.dryRun) {
    result.filesWritten.push(".env.local (dry-run)");
    return result;
  }

  const envPath = join(projectDir, ".env.local");
  const newContent = generateEnvContent(answers);

  // ─── Handle existing .env.local ─────────────────────────────────────
  if (existsSync(envPath)) {
    const action =
      conflictAction ?? (options.overwrite ? "overwrite" : "abort");

    switch (action) {
      case "merge": {
        try {
          const existing = readFileSync(envPath, "utf-8");
          const merged = mergeEnvContent(existing, newContent);
          writeFileSync(envPath, merged.content, "utf-8");
          result.merged.push(".env.local");
          result.filesWritten.push(".env.local (merged)");
        } catch (err) {
          throw new FileSystemError(
            "merge",
            envPath,
            err instanceof Error ? err : undefined,
          );
        }
        break;
      }
      case "backup": {
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const backupPath = join(projectDir, `.env.local.backup.${timestamp}`);
        try {
          copyFileSync(envPath, backupPath);
          result.backedUp.push(backupPath);
          writeFileSync(envPath, newContent, "utf-8");
          result.filesWritten.push(".env.local");
        } catch (err) {
          throw new FileSystemError(
            "backup",
            envPath,
            err instanceof Error ? err : undefined,
          );
        }
        break;
      }
      case "overwrite": {
        try {
          writeFileSync(envPath, newContent, "utf-8");
          result.filesWritten.push(".env.local");
        } catch (err) {
          throw new FileSystemError(
            "write",
            envPath,
            err instanceof Error ? err : undefined,
          );
        }
        break;
      }
      case "abort":
      default:
        result.skipped.push(".env.local");
        break;
    }
  } else {
    // No existing file — write fresh
    try {
      writeFileSync(envPath, newContent, "utf-8");
      result.filesWritten.push(".env.local");
    } catch (err) {
      throw new FileSystemError(
        "write",
        envPath,
        err instanceof Error ? err : undefined,
      );
    }
  }

  // ─── Orgs patch (only if disabled) ──────────────────────────────────
  if (!answers.orgsEnabled) {
    try {
      const patchDir = join(projectDir, "lib", "config");
      mkdirSync(patchDir, { recursive: true });
      const patchPath = join(patchDir, "app.ts.patch");
      writeFileSync(patchPath, generateOrgsPatch(), "utf-8");
      result.filesWritten.push("lib/config/app.ts.patch");
    } catch (err) {
      throw new FileSystemError(
        "write",
        "lib/config/app.ts.patch",
        err instanceof Error ? err : undefined,
      );
    }
  }

  return result;
}

/**
 * Check if .env.local already exists in the project directory.
 */
export function hasExistingEnvFile(projectDir: string): boolean {
  return existsSync(join(projectDir, ".env.local"));
}

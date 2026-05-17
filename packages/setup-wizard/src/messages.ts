/**
 * =============================================================================
 * USER-FACING STRINGS
 * =============================================================================
 *
 * Every string displayed to the user lives here.
 * Logic files import from this module — no inline strings.
 *
 * =============================================================================
 */

import pc from "picocolors";

// =============================================================================
// BRANDING
// =============================================================================

export const BRAND = "setup-wizard";
export const VERSION = "1.0.0";

const LOGO = [
  pc.cyan("  ██╗   ██╗██╗██████╗ ███████╗██╗  ██╗██╗  ██╗"),
  pc.cyan("  ██║   ██║██║██╔══██╗██╔════╝██║  ██║██║  ██║"),
  pc.cyan("  ██║   ██║██║██████╔╝█████╗  ███████║███████║"),
  pc.cyan("  ╚██╗ ██╔╝██║██╔══██╗██╔══╝  ╚════██║╚════██║"),
  pc.cyan("   ╚████╔╝ ██║██████╔╝███████╗     ██║     ██║"),
  pc.cyan("    ╚═══╝  ╚═╝╚═════╝ ╚══════╝     ╚═╝     ╚═╝"),
].join("\n");

export const INTRO_BANNER = `\n${LOGO}\n${pc.dim(`  setup-wizard v${VERSION}`)}\n`;
export const OUTRO_SUCCESS = `Problems? ${pc.underline(pc.cyan("https://vibe44.com/docs"))}`;

// =============================================================================
// STEP PROGRESS
// =============================================================================

export function stepHeader(
  current: number,
  total: number,
  label: string,
): string {
  return `${pc.dim(`[${current}/${total}]`)} ${pc.bold(label)}`;
}

export function keyProgress(
  current: number,
  total: number,
  label: string,
): string {
  return `${pc.dim(`(${current}/${total})`)} ${label}`;
}

// =============================================================================
// GROUP LABELS
// =============================================================================

export const GROUP_LABELS = {
  projectIdentity: "Project Identity",
  infrastructure: "Infrastructure",
  apiKeys: "API Keys",
} as const;

// =============================================================================
// Q1–Q3: PROJECT IDENTITY
// =============================================================================

export const PROJECT_NAME_MSG = "Project name";
export const PROJECT_NAME_PLACEHOLDER = "my-saas";
export const PROJECT_NAME_VALIDATION_ERROR =
  "Must be lowercase alphanumeric + hyphens only, max 50 chars.";

export const DISPLAY_NAME_MSG = "App display name";
export const DISPLAY_NAME_HINT = "Used in browser tab, emails, and marketing";



// =============================================================================
// Q4: PAYMENT PROVIDER
// =============================================================================

export const PAYMENT_PROVIDER_MSG = "Payment provider";
export const PAYMENT_PROVIDERS = [
  {
    value: "stripe" as const,
    label: "Stripe",
    hint: "Global standard, best ecosystem",
  },
  {
    value: "polar" as const,
    label: "Polar",
    hint: "EU-friendly, Merchant of Record (recommended for EU founders)",
  },
  {
    value: "lemon-squeezy" as const,
    label: "Lemon Squeezy",
    hint: "Simple, all-in-one MoR",
  },
  {
    value: "dodo" as const,
    label: "Dodo",
    hint: "Emerging markets + global",
  },
  {
    value: "creem" as const,
    label: "Creem",
    hint: "Simplified setup, indie-friendly",
  },
] as const;

// =============================================================================
// Q5: AI PROVIDER
// =============================================================================

export const AI_PROVIDER_MSG = "AI provider";
export const AI_PROVIDERS = [
  {
    value: "gemini" as const,
    label: "Gemini",
    hint: "Built-in RAG + embeddings, recommended",
  },
  {
    value: "openai" as const,
    label: "OpenAI",
    hint: "GPT-5 mini, requires separate embedding config",
  },
  {
    value: "anthropic" as const,
    label: "Anthropic",
    hint: "Claude Sonnet, requires Gemini/OpenAI for embeddings",
  },
  {
    value: "deepseek" as const,
    label: "DeepSeek",
    hint: "DeepSeek Chat, requires Gemini/OpenAI for embeddings",
  },
] as const;

// =============================================================================
// Q6: EMAIL PROVIDER
// =============================================================================

export const EMAIL_PROVIDER_MSG = "Email provider";
export const EMAIL_PROVIDERS = [
  {
    value: "resend" as const,
    label: "Resend",
    hint: "Modern, developer-first",
  },
  {
    value: "postmark" as const,
    label: "Postmark",
    hint: "Best deliverability",
  },
  {
    value: "sendgrid" as const,
    label: "SendGrid",
    hint: "High-volume, Twilio-backed",
  },
  {
    value: "brevo" as const,
    label: "Brevo",
    hint: "All-in-one marketing + transactional",
  },
] as const;

// =============================================================================
// Q7: ANALYTICS PROVIDER
// =============================================================================

export const ANALYTICS_PROVIDER_MSG = "Analytics provider";
export const ANALYTICS_PROVIDERS = [
  {
    value: "google" as const,
    label: "Google Analytics 4",
    hint: "Industry standard, highly robust",
  },
  {
    value: "datafast" as const,
    label: "DataFast",
    hint: "Privacy-first, fast and minimal",
  },
  {
    value: "mixpanel" as const,
    label: "Mixpanel",
    hint: "Advanced product analytics and funnels",
  },
  {
    value: "posthog" as const,
    label: "PostHog",
    hint: "Open-source product OS",
  },
  {
    value: "plausible" as const,
    label: "Plausible",
    hint: "Simple, privacy-friendly alternative to GA",
  },
  {
    value: "pirsch" as const,
    label: "Pirsch",
    hint: "Cookieless, open-source analytics",
  },
  {
    value: "umami" as const,
    label: "Umami",
    hint: "Simple, fast, privacy-focused alternative",
  },
  {
    value: "vercel" as const,
    label: "Vercel Analytics",
    hint: "Built-in if you use Vercel (no env vars needed)",
  },
  {
    value: "vemetric" as const,
    label: "Vemetric",
    hint: "Privacy-friendly analytics",
  },
] as const;

// =============================================================================
// Q8–Q9: FEATURE TOGGLES
// =============================================================================

export const ORGS_MSG = "Enable multi-tenancy / organizations?";
export const ORGS_DISABLED_NOTE =
  "You can enable this later via lib/config/app.ts";

export const VOICE_MSG = "Enable voice features (TTS/STT)?";
export const VOICE_PROVIDER_MSG = "Voice provider";
export const VOICE_PROVIDERS = [
  {
    value: "elevenlabs" as const,
    label: "ElevenLabs",
    hint: "Premium TTS + STT (Diarization, Event Tagging)",
  },
  {
    value: "murf" as const,
    label: "Murf AI",
    hint: "High-quality realistic voices",
  },
] as const;

export const VOICE_ENABLED_NOTE =
  "Requires API keys — add them after setup or enter now";

// =============================================================================
// Q10: BACKGROUND JOBS PROVIDER
// =============================================================================

export const BACKGROUND_JOBS_PROVIDER_MSG = "Background jobs provider";
export const BACKGROUND_JOBS_PROVIDERS = [
  {
    value: "qstash" as const,
    label: "QStash (Upstash)",
    hint: "HTTP-based, no external runtime, works on any host (recommended)",
  },
  {
    value: "trigger" as const,
    label: "Trigger.dev",
    hint: "Dedicated dashboard, long-running task support",
  },
] as const;

// =============================================================================
// API KEY PROMPTS
// =============================================================================

export const API_KEY_SKIP_HINT =
  "Press Enter to skip — you can add this to .env.local later.";

export const API_KEY_URLS: Record<string, string> = {
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: "https://supabase.com/dashboard",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "https://supabase.com/dashboard",
  SUPABASE_SECRET_KEY: "https://supabase.com/dashboard",
  DATABASE_URL: "https://supabase.com/dashboard",

  // Stripe
  STRIPE_SECRET_KEY: "https://dashboard.stripe.com/apikeys",
  STRIPE_PUBLISHABLE_KEY: "https://dashboard.stripe.com/apikeys",

  // Polar
  POLAR_API_KEY: "https://polar.sh/settings",

  // Lemon Squeezy
  LEMONSQUEEZY_API_KEY: "https://app.lemonsqueezy.com/settings/api",
  LEMONSQUEEZY_STORE_ID: "https://app.lemonsqueezy.com/settings/api",

  // Dodo
  DODO_API_KEY: "https://dashboard.dodopayments.com",

  // Creem
  CREEM_API_KEY: "https://creem.io/dashboard",

  // AI
  GEMINI_API_KEY: "https://aistudio.google.com/apikey",
  OPENAI_API_KEY: "https://platform.openai.com/api-keys",
  ANTHROPIC_API_KEY: "https://console.anthropic.com/settings/keys",
  DEEPSEEK_API_KEY: "https://platform.deepseek.com/api_keys",

  // Email
  RESEND_API_KEY: "https://resend.com/api-keys",
  POSTMARK_API_KEY: "https://account.postmarkapp.com/servers",
  SENDGRID_API_KEY: "https://app.sendgrid.com/settings/api_keys",
  BREVO_API_KEY: "https://app.brevo.com/settings/keys/api",

  // Voice
  ELEVENLABS_API_KEY: "https://elevenlabs.io/app/settings/api-keys",
  MURFAI_API_KEY: "https://murf.ai/api/api-keys",

  // Analytics
  NEXT_PUBLIC_GA_MEASUREMENT_ID: "https://analytics.google.com",
  NEXT_PUBLIC_DATAFAST_WEBSITE_ID: "https://datafa.st/dashboard",
  NEXT_PUBLIC_DATAFAST_DOMAIN: "https://datafa.st/dashboard",
  NEXT_PUBLIC_MIXPANEL_TOKEN: "https://mixpanel.com/settings",
  NEXT_PUBLIC_POSTHOG_KEY: "https://app.posthog.com/project/settings",
  NEXT_PUBLIC_POSTHOG_HOST: "https://app.posthog.com/project/settings",
  NEXT_PUBLIC_PLAUSIBLE_DOMAIN: "https://plausible.io/sites",
  NEXT_PUBLIC_PIRSCH_CODE: "https://pirsch.io",
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: "https://cloud.umami.is",
  NEXT_PUBLIC_UMAMI_HOST: "https://cloud.umami.is",
  NEXT_PUBLIC_VEMETRIC_TOKEN: "https://vemetric.com",

  // Upstash (Redis + QStash)
  UPSTASH_REDIS_REST_URL: "https://console.upstash.com/redis",
  UPSTASH_REDIS_REST_TOKEN: "https://console.upstash.com/redis",
  QSTASH_TOKEN: "https://console.upstash.com/qstash",
  QSTASH_CURRENT_SIGNING_KEY: "https://console.upstash.com/qstash",
  QSTASH_NEXT_SIGNING_KEY: "https://console.upstash.com/qstash",

  // Trigger.dev
  TRIGGER_SECRET_KEY: "https://cloud.trigger.dev",
  TRIGGER_PROJECT_ID: "https://cloud.trigger.dev",

  // Sentry
  SENTRY_DSN: "https://sentry.io",
  SENTRY_AUTH_TOKEN: "https://sentry.io",
  SENTRY_ORG: "https://sentry.io",
  SENTRY_PROJECT: "https://sentry.io",
};

/** Human-readable label for an env var key */
export function apiKeyLabel(key: string): string {
  return `${key}  ${pc.dim(`→ ${API_KEY_URLS[key] ?? ""}`)}`;
}

/** Human-readable label for an optional env var key */
export function apiKeyOptionalLabel(key: string): string {
  return `${key} ${pc.dim("(optional)")}  ${pc.dim(`→ ${API_KEY_URLS[key] ?? ""}`)}`;
}

// =============================================================================
// POST-SETUP
// =============================================================================

export const INSTALLING_DEPS = "Installing dependencies...";
export const INSTALL_SUCCESS = "Dependencies installed.";
export const INSTALL_FAIL = "npm install failed. Run it manually after setup.";

export const SUPABASE_CLI_INSTALLING = "Installing Supabase CLI...";
export const SUPABASE_CLI_INSTALLED = "Supabase CLI installed.";
export const SUPABASE_CLI_FAIL =
  "Supabase CLI installation failed. Run manually: npm install --save-dev supabase@latest";

export const DB_PUSH_PROMPT = "Push database schema to Supabase now?";
export const DB_PUSHING = "Pushing schema to Supabase...";
export const DB_PUSH_SUCCESS = "Database schema pushed.";
export const DB_PUSH_FAIL =
  "Schema push failed. Run manually: npx supabase db query -f supabase/schema.sql --db-url YOUR_DATABASE_URL";

export const ORGS_PATCH_NOTE = `Apply this patch manually or set config.features.organizations = false in lib/config/app.ts`;

// =============================================================================
// IDEMPOTENCY / FILE CONFLICT
// =============================================================================

export const ENV_CONFLICT_MSG =
  ".env.local already exists. What would you like to do?";
export const ENV_CONFLICT_OPTIONS = [
  {
    value: "merge" as const,
    label: "Merge",
    hint: "Keep existing values, add new keys only",
  },
  {
    value: "backup" as const,
    label: "Backup & overwrite",
    hint: "Save .env.local.backup.{timestamp}, then overwrite",
  },
  {
    value: "overwrite" as const,
    label: "Overwrite",
    hint: "Replace the entire file",
  },
  {
    value: "abort" as const,
    label: "Abort",
    hint: "Keep existing file, skip writing",
  },
] as const;

export type ConflictAction = "merge" | "backup" | "overwrite" | "abort";

// =============================================================================
// RESUME / CHECKPOINT
// =============================================================================

export const RESUME_FOUND_MSG =
  "Previous setup session found. Resume from where you left off?";
export const RESUME_CLEARED = "Previous session cleared. Starting fresh.";

// =============================================================================
// VALIDATION
// =============================================================================

export const VALIDATION_HEADER = "Validating API key formats...";
export const VALIDATION_PASS = "All API keys passed format validation.";
export const VALIDATION_WARN =
  "Some API keys have format issues (see above). You can fix them in .env.local later.";

// =============================================================================
// ELAPSED TIME
// =============================================================================

export function elapsedMessage(ms: number): string {
  const seconds = ms / 1_000;
  if (seconds < 60) return `Done in ${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  return `Done in ${minutes}m ${remainingSeconds}s`;
}

// =============================================================================
// SUMMARY
// =============================================================================

export function summaryBox(opts: {
  projectName: string;
  paymentProvider: string;
  aiProvider: string;
  emailProvider: string;
  analyticsProvider: string;
  backgroundJobsProvider: string;
  orgsEnabled: boolean;
  voiceEnabled: boolean;
  voiceProvider: string;
  apiKeyCount?: number;
  validationPassed?: boolean;
}): string {
  const badge = (label: string, value: string, active = true) =>
    `  ${pc.dim(label.padEnd(14))} ${active ? pc.green(value) : pc.yellow(value)}`;

  const status = (enabled: boolean) =>
    enabled ? pc.green("● enabled") : pc.dim("○ disabled");

  return [
    `✅ ${pc.bold(opts.projectName)} is ready.`,
    "",
    badge("Payment", opts.paymentProvider),
    badge("AI", opts.aiProvider),
    badge("Voice", opts.voiceProvider, opts.voiceEnabled),
    badge("Email", opts.emailProvider),
    badge("Analytics", opts.analyticsProvider),
    badge("BG Jobs", opts.backgroundJobsProvider),
    `  ${pc.dim("Orgs".padEnd(14))} ${status(opts.orgsEnabled)}`,
    "",
    `  ${pc.bold("Next steps:")}`,
    `  ${pc.dim("1.")} npm run dev`,
    `  ${pc.dim("2.")} Open ${pc.cyan("http://localhost:3000")}`,
    "",
    `  ${pc.dim("Docs:")} ${pc.underline(pc.cyan("https://vibe44.com/docs"))}`,
  ].join("\n");
}

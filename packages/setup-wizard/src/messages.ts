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

export const INTRO_BANNER = `${pc.bgCyan(pc.black(` ${BRAND} v${VERSION} `))}`;
export const OUTRO_SUCCESS = `Problems? ${pc.underline(pc.cyan("https://vibe44.com/docs"))}`;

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

export const SUPPORT_EMAIL_MSG = "Support email address";
export const SUPPORT_EMAIL_VALIDATION_ERROR = "Must be a valid email address.";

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
    hint: "GPT-4o-mini, requires separate embedding config",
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
// Q7–Q8: FEATURE TOGGLES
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
// API KEY PROMPTS
// =============================================================================

export const API_KEY_SKIP_HINT =
  "Press Enter to skip — you can add this to .env.local later.";

export const API_KEY_URLS: Record<string, string> = {
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: "https://supabase.com/dashboard",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "https://supabase.com/dashboard",
  SUPABASE_SECRET_KEY: "https://supabase.com/dashboard",

  // Stripe
  STRIPE_SECRET_KEY: "https://dashboard.stripe.com/apikeys",
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "https://dashboard.stripe.com/apikeys",

  // Polar
  POLAR_ACCESS_TOKEN: "https://polar.sh/settings",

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
  MURF_API_KEY: "https://murf.ai/dashboard",

  // Upstash
  UPSTASH_REDIS_REST_URL: "https://console.upstash.com/redis",
  UPSTASH_REDIS_REST_TOKEN: "https://console.upstash.com/redis",
};

/** Human-readable label for an env var key */
export function apiKeyLabel(key: string): string {
  return `${key}  ${pc.dim(`→ ${API_KEY_URLS[key] ?? ""}`)}`;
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
  "Schema push failed. Run manually: npx supabase db push";

export const ORGS_PATCH_NOTE = `Apply this patch manually or set config.features.organizations = false in lib/config/app.ts`;

// =============================================================================
// SUMMARY
// =============================================================================

export function summaryBox(opts: {
  projectName: string;
  paymentProvider: string;
  aiProvider: string;
  emailProvider: string;
  orgsEnabled: boolean;
  voiceEnabled: boolean;
}): string {
  return [
    `✅ ${pc.bold(opts.projectName)} is ready.`,
    "",
    `Payment:  ${opts.paymentProvider}`,
    `AI:       ${opts.aiProvider}`,
    `Email:    ${opts.emailProvider}`,
    `Orgs:     ${opts.orgsEnabled ? "enabled" : "disabled"}`,
    `Voice:    ${opts.voiceEnabled ? "enabled" : "disabled"}`,
    "",
    `Next steps:`,
    `  1. npm run dev`,
    `  2. Open ${pc.cyan("http://localhost:3000")}`,
    "",
    `Docs: ${pc.underline(pc.cyan("https://vibe44.com/docs"))}`,
  ].join("\n");
}

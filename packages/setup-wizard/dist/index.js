#!/usr/bin/env node

// src/index.ts
import { Command } from "commander";
import * as p3 from "@clack/prompts";
import { resolve as resolve2 } from "path";
import { existsSync as existsSync3 } from "fs";

// src/messages.ts
import pc from "picocolors";
var VERSION = "1.0.0";
var LOGO = [
  pc.cyan("  \u2566  \u2566 \u2566 \u2554\u2557  \u2554\u2550\u2557 \u2566 \u2566 \u2566 \u2566"),
  pc.cyan("  \u255A\u2557\u2554\u255D \u2551 \u2560\u2569\u2557 \u2551\u2563  \u255A\u2550\u2563 \u255A\u2550\u2563"),
  pc.cyan("   \u255A\u255D  \u2569 \u255A\u2550\u255D \u255A\u2550\u255D   \u2569   \u2569")
].join("\n");
var INTRO_BANNER = `
${LOGO}
${pc.dim(`  setup-wizard v${VERSION}`)}
`;
var OUTRO_SUCCESS = `Problems? ${pc.underline(pc.cyan("https://vibe44.com/docs"))}`;
function stepHeader(current, total, label) {
  return `${pc.dim(`[${current}/${total}]`)} ${pc.bold(label)}`;
}
function keyProgress(current, total, label) {
  return `${pc.dim(`(${current}/${total})`)} ${label}`;
}
var PROJECT_NAME_MSG = "Project name";
var PROJECT_NAME_PLACEHOLDER = "my-saas";
var PROJECT_NAME_VALIDATION_ERROR = "Must be lowercase alphanumeric + hyphens only, max 50 chars.";
var DISPLAY_NAME_MSG = "App display name";
var DISPLAY_NAME_HINT = "Used in browser tab, emails, and marketing";
var SUPPORT_EMAIL_MSG = "Support email address";
var SUPPORT_EMAIL_VALIDATION_ERROR = "Must be a valid email address.";
var PAYMENT_PROVIDER_MSG = "Payment provider";
var PAYMENT_PROVIDERS = [
  {
    value: "stripe",
    label: "Stripe",
    hint: "Global standard, best ecosystem"
  },
  {
    value: "polar",
    label: "Polar",
    hint: "EU-friendly, Merchant of Record (recommended for EU founders)"
  },
  {
    value: "lemon-squeezy",
    label: "Lemon Squeezy",
    hint: "Simple, all-in-one MoR"
  },
  {
    value: "dodo",
    label: "Dodo",
    hint: "Emerging markets + global"
  },
  {
    value: "creem",
    label: "Creem",
    hint: "Simplified setup, indie-friendly"
  }
];
var AI_PROVIDER_MSG = "AI provider";
var AI_PROVIDERS = [
  {
    value: "gemini",
    label: "Gemini",
    hint: "Built-in RAG + embeddings, recommended"
  },
  {
    value: "openai",
    label: "OpenAI",
    hint: "GPT-4o-mini, requires separate embedding config"
  },
  {
    value: "anthropic",
    label: "Anthropic",
    hint: "Claude Sonnet, requires Gemini/OpenAI for embeddings"
  },
  {
    value: "deepseek",
    label: "DeepSeek",
    hint: "DeepSeek Chat, requires Gemini/OpenAI for embeddings"
  }
];
var EMAIL_PROVIDER_MSG = "Email provider";
var EMAIL_PROVIDERS = [
  {
    value: "resend",
    label: "Resend",
    hint: "Modern, developer-first"
  },
  {
    value: "postmark",
    label: "Postmark",
    hint: "Best deliverability"
  },
  {
    value: "sendgrid",
    label: "SendGrid",
    hint: "High-volume, Twilio-backed"
  },
  {
    value: "brevo",
    label: "Brevo",
    hint: "All-in-one marketing + transactional"
  }
];
var ORGS_MSG = "Enable multi-tenancy / organizations?";
var ORGS_DISABLED_NOTE = "You can enable this later via lib/config/app.ts";
var VOICE_MSG = "Enable voice features (TTS/STT)?";
var VOICE_PROVIDER_MSG = "Voice provider";
var VOICE_PROVIDERS = [
  {
    value: "elevenlabs",
    label: "ElevenLabs",
    hint: "Premium TTS + STT (Diarization, Event Tagging)"
  },
  {
    value: "murf",
    label: "Murf AI",
    hint: "High-quality realistic voices"
  }
];
var VOICE_ENABLED_NOTE = "Requires API keys \u2014 add them after setup or enter now";
var API_KEY_SKIP_HINT = "Press Enter to skip \u2014 you can add this to .env.local later.";
var API_KEY_URLS = {
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: "https://supabase.com/dashboard",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "https://supabase.com/dashboard",
  SUPABASE_SECRET_KEY: "https://supabase.com/dashboard",
  // Stripe
  STRIPE_SECRET_KEY: "https://dashboard.stripe.com/apikeys",
  STRIPE_PUBLISHABLE_KEY: "https://dashboard.stripe.com/apikeys",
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
  MURFAI_API_KEY: "https://murf.ai/api/api-keys",
  // Upstash
  UPSTASH_REDIS_REST_URL: "https://console.upstash.com/redis",
  UPSTASH_REDIS_REST_TOKEN: "https://console.upstash.com/redis"
};
function apiKeyLabel(key) {
  return `${key}  ${pc.dim(`\u2192 ${API_KEY_URLS[key] ?? ""}`)}`;
}
var INSTALLING_DEPS = "Installing dependencies...";
var INSTALL_SUCCESS = "Dependencies installed.";
var INSTALL_FAIL = "npm install failed. Run it manually after setup.";
var SUPABASE_CLI_INSTALLING = "Installing Supabase CLI...";
var SUPABASE_CLI_INSTALLED = "Supabase CLI installed.";
var SUPABASE_CLI_FAIL = "Supabase CLI installation failed. Run manually: npm install --save-dev supabase@latest";
var DB_PUSH_PROMPT = "Push database schema to Supabase now?";
var DB_PUSHING = "Pushing schema to Supabase...";
var DB_PUSH_SUCCESS = "Database schema pushed.";
var DB_PUSH_FAIL = "Schema push failed. Run manually: npx supabase db push";
var ORGS_PATCH_NOTE = `Apply this patch manually or set config.features.organizations = false in lib/config/app.ts`;
var ENV_CONFLICT_MSG = ".env.local already exists. What would you like to do?";
var ENV_CONFLICT_OPTIONS = [
  {
    value: "merge",
    label: "Merge",
    hint: "Keep existing values, add new keys only"
  },
  {
    value: "backup",
    label: "Backup & overwrite",
    hint: "Save .env.local.backup.{timestamp}, then overwrite"
  },
  {
    value: "overwrite",
    label: "Overwrite",
    hint: "Replace the entire file"
  },
  {
    value: "abort",
    label: "Abort",
    hint: "Keep existing file, skip writing"
  }
];
var RESUME_FOUND_MSG = "Previous setup session found. Resume from where you left off?";
var RESUME_CLEARED = "Previous session cleared. Starting fresh.";
var VALIDATION_PASS = "All API keys passed format validation.";
var VALIDATION_WARN = "Some API keys have format issues (see above). You can fix them in .env.local later.";
function elapsedMessage(ms) {
  const seconds = ms / 1e3;
  if (seconds < 60) return `Done in ${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  return `Done in ${minutes}m ${remainingSeconds}s`;
}
function summaryBox(opts) {
  const badge = (label, value, active = true) => `  ${pc.dim(label.padEnd(10))} ${active ? pc.green(value) : pc.yellow(value)}`;
  const status = (enabled) => enabled ? pc.green("\u25CF enabled") : pc.dim("\u25CB disabled");
  return [
    `\u2705 ${pc.bold(opts.projectName)} is ready.`,
    "",
    badge("Payment", opts.paymentProvider),
    badge("AI", opts.aiProvider),
    badge("Email", opts.emailProvider),
    `  ${pc.dim("Orgs".padEnd(10))} ${status(opts.orgsEnabled)}`,
    `  ${pc.dim("Voice".padEnd(10))} ${status(opts.voiceEnabled)}`,
    "",
    `  ${pc.bold("Next steps:")}`,
    `  ${pc.dim("1.")} npm run dev`,
    `  ${pc.dim("2.")} Open ${pc.cyan("http://localhost:3000")}`,
    "",
    `  ${pc.dim("Docs:")} ${pc.underline(pc.cyan("https://vibe44.com/docs"))}`
  ].join("\n");
}

// src/prompts.ts
import * as p from "@clack/prompts";

// src/errors.ts
var SetupWizardError = class extends Error {
  constructor(message, code, remediation) {
    super(message);
    this.code = code;
    this.remediation = remediation;
    this.name = "SetupWizardError";
  }
};
var CancelError = class extends SetupWizardError {
  constructor() {
    super("Setup cancelled by user.", "CANCELLED");
  }
};
var FileSystemError = class extends SetupWizardError {
  constructor(operation, path, cause) {
    super(
      `Failed to ${operation} "${path}"${cause ? `: ${cause.message}` : ""}`,
      "FS_ERROR",
      `Check file permissions and available disk space. Path: ${path}`
    );
  }
};

// src/validator.ts
var URL_RE = /^https?:\/\/.+/;
var FORMAT_VALIDATORS = {
  // ─── Supabase ──────────────────────────────────────────────────────────
  NEXT_PUBLIC_SUPABASE_URL: (value) => {
    const valid = URL_RE.test(value) && value.includes("supabase");
    return {
      key: "NEXT_PUBLIC_SUPABASE_URL",
      valid,
      message: valid ? void 0 : "Must be a valid Supabase URL (https://your-project.supabase.co)"
    };
  },
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: (value) => {
    const valid = value.startsWith("sb_publishable_") || value.startsWith("eyJ");
    return {
      key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      valid,
      message: valid ? void 0 : "Must start with sb_publishable_ or be a valid JWT"
    };
  },
  SUPABASE_SECRET_KEY: (value) => {
    const valid = value.startsWith("sb_secret_") || value.startsWith("eyJ");
    return {
      key: "SUPABASE_SECRET_KEY",
      valid,
      message: valid ? void 0 : "Must start with sb_secret_ or be a valid JWT"
    };
  },
  // ─── Stripe ────────────────────────────────────────────────────────────
  STRIPE_SECRET_KEY: (value) => {
    const valid = /^(sk_test_|sk_live_|rk_test_|rk_live_)/.test(value);
    return {
      key: "STRIPE_SECRET_KEY",
      valid,
      message: valid ? void 0 : "Must start with sk_test_ or sk_live_"
    };
  },
  STRIPE_PUBLISHABLE_KEY: (value) => {
    const valid = /^pk_(test|live)_/.test(value);
    return {
      key: "STRIPE_PUBLISHABLE_KEY",
      valid,
      message: valid ? void 0 : "Must start with pk_test_ or pk_live_"
    };
  },
  // ─── Polar ─────────────────────────────────────────────────────────────
  POLAR_ACCESS_TOKEN: (value) => {
    const valid = value.length >= 20;
    return {
      key: "POLAR_ACCESS_TOKEN",
      valid,
      message: valid ? void 0 : "Token appears too short (min 20 chars)"
    };
  },
  // ─── Lemon Squeezy ────────────────────────────────────────────────────
  LEMONSQUEEZY_API_KEY: (value) => {
    const valid = value.length >= 20;
    return {
      key: "LEMONSQUEEZY_API_KEY",
      valid,
      message: valid ? void 0 : "API key appears too short (min 20 chars)"
    };
  },
  LEMONSQUEEZY_STORE_ID: (value) => {
    const valid = /^\d+$/.test(value);
    return {
      key: "LEMONSQUEEZY_STORE_ID",
      valid,
      message: valid ? void 0 : "Store ID must be numeric"
    };
  },
  // ─── Dodo ──────────────────────────────────────────────────────────────
  DODO_API_KEY: (value) => {
    const valid = value.length >= 10;
    return {
      key: "DODO_API_KEY",
      valid,
      message: valid ? void 0 : "API key appears too short"
    };
  },
  // ─── Creem ─────────────────────────────────────────────────────────────
  CREEM_API_KEY: (value) => {
    const valid = value.length >= 10;
    return {
      key: "CREEM_API_KEY",
      valid,
      message: valid ? void 0 : "API key appears too short"
    };
  },
  // ─── AI: Gemini ────────────────────────────────────────────────────────
  GEMINI_API_KEY: (value) => {
    const valid = value.startsWith("AIza") || value.length >= 20;
    return {
      key: "GEMINI_API_KEY",
      valid,
      message: valid ? void 0 : "Gemini API keys typically start with AIza"
    };
  },
  // ─── AI: OpenAI ────────────────────────────────────────────────────────
  OPENAI_API_KEY: (value) => {
    const valid = value.startsWith("sk-");
    return {
      key: "OPENAI_API_KEY",
      valid,
      message: valid ? void 0 : "Must start with sk-"
    };
  },
  // ─── AI: Anthropic ─────────────────────────────────────────────────────
  ANTHROPIC_API_KEY: (value) => {
    const valid = value.startsWith("sk-ant-");
    return {
      key: "ANTHROPIC_API_KEY",
      valid,
      message: valid ? void 0 : "Must start with sk-ant-"
    };
  },
  // ─── AI: DeepSeek ──────────────────────────────────────────────────────
  DEEPSEEK_API_KEY: (value) => {
    const valid = value.startsWith("sk-") || value.length >= 20;
    return {
      key: "DEEPSEEK_API_KEY",
      valid,
      message: valid ? void 0 : "Must start with sk-"
    };
  },
  // ─── Email: Resend ─────────────────────────────────────────────────────
  RESEND_API_KEY: (value) => {
    const valid = value.startsWith("re_");
    return {
      key: "RESEND_API_KEY",
      valid,
      message: valid ? void 0 : "Must start with re_"
    };
  },
  // ─── Email: Postmark ───────────────────────────────────────────────────
  POSTMARK_API_KEY: (value) => {
    const valid = value.length >= 20 && /^[a-f0-9-]+$/i.test(value);
    return {
      key: "POSTMARK_API_KEY",
      valid,
      message: valid ? void 0 : "Must be a valid Postmark server token (UUID format)"
    };
  },
  // ─── Email: SendGrid ───────────────────────────────────────────────────
  SENDGRID_API_KEY: (value) => {
    const valid = value.startsWith("SG.");
    return {
      key: "SENDGRID_API_KEY",
      valid,
      message: valid ? void 0 : "Must start with SG."
    };
  },
  // ─── Email: Brevo ──────────────────────────────────────────────────────
  BREVO_API_KEY: (value) => {
    const valid = value.startsWith("xkeysib-");
    return {
      key: "BREVO_API_KEY",
      valid,
      message: valid ? void 0 : "Must start with xkeysib-"
    };
  },
  // ─── Voice: ElevenLabs ─────────────────────────────────────────────────
  ELEVENLABS_API_KEY: (value) => {
    const valid = value.length >= 20;
    return {
      key: "ELEVENLABS_API_KEY",
      valid,
      message: valid ? void 0 : "API key appears too short"
    };
  },
  // ─── Voice: Murf AI ────────────────────────────────────────────────────
  MURFAI_API_KEY: (value) => {
    const valid = value.length >= 10;
    return {
      key: "MURFAI_API_KEY",
      valid,
      message: valid ? void 0 : "API key appears too short"
    };
  },
  // ─── Upstash ───────────────────────────────────────────────────────────
  UPSTASH_REDIS_REST_URL: (value) => {
    const valid = URL_RE.test(value) && value.includes("upstash");
    return {
      key: "UPSTASH_REDIS_REST_URL",
      valid,
      message: valid ? void 0 : "Must be a valid Upstash Redis URL"
    };
  },
  UPSTASH_REDIS_REST_TOKEN: (value) => {
    const valid = value.length >= 20;
    return {
      key: "UPSTASH_REDIS_REST_TOKEN",
      valid,
      message: valid ? void 0 : "Token appears too short"
    };
  }
};
function validateApiKey(key, value) {
  if (!value || value.trim() === "") {
    return { key, valid: true, message: "Skipped (empty)" };
  }
  const validator = FORMAT_VALIDATORS[key];
  if (!validator) {
    return { key, valid: true };
  }
  return validator(value);
}
function validateApiKeys(apiKeys) {
  const results = [];
  for (const [key, value] of Object.entries(apiKeys)) {
    results.push(validateApiKey(key, value));
  }
  return results;
}

// src/state.ts
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  unlinkSync
} from "fs";
import { join } from "path";
import { homedir } from "os";
var STATE_DIR = join(homedir(), ".vibe44");
var STATE_FILE = join(STATE_DIR, "state.json");
function saveCheckpoint(projectDir, completedGroups, partialAnswers) {
  mkdirSync(STATE_DIR, { recursive: true });
  const safeAnswers = { ...partialAnswers };
  delete safeAnswers.apiKeys;
  const checkpoint = {
    version: 1,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    projectDir,
    completedGroups,
    partialAnswers: safeAnswers
  };
  writeFileSync(STATE_FILE, JSON.stringify(checkpoint, null, 2), "utf-8");
}
function loadCheckpoint() {
  if (!existsSync(STATE_FILE)) return null;
  try {
    const raw = readFileSync(STATE_FILE, "utf-8");
    const checkpoint = JSON.parse(raw);
    if (checkpoint.version !== 1) return null;
    return checkpoint;
  } catch {
    return null;
  }
}
function clearCheckpoint() {
  if (existsSync(STATE_FILE)) {
    unlinkSync(STATE_FILE);
  }
}
function hasCheckpoint() {
  return existsSync(STATE_FILE);
}

// src/prompts.ts
import { resolve } from "path";
var DEFAULTS = {
  projectName: "my-saas",
  displayName: "My SaaS",
  supportEmail: "support@example.com",
  paymentProvider: "stripe",
  aiProvider: "gemini",
  emailProvider: "resend",
  orgsEnabled: true,
  voiceEnabled: false,
  voiceProvider: "elevenlabs",
  apiKeys: {}
};
var PROJECT_NAME_RE = /^[a-z0-9][a-z0-9-]*$/;
function validateProjectName(value) {
  if (!value) return PROJECT_NAME_VALIDATION_ERROR;
  if (value.length > 50) return PROJECT_NAME_VALIDATION_ERROR;
  if (!PROJECT_NAME_RE.test(value)) return PROJECT_NAME_VALIDATION_ERROR;
  return void 0;
}
function validateEmail(value) {
  if (!value) return SUPPORT_EMAIL_VALIDATION_ERROR;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    return SUPPORT_EMAIL_VALIDATION_ERROR;
  return void 0;
}
function toDisplayName(slug) {
  return slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}
function onCancel() {
  throw new CancelError();
}
function getRequiredApiKeys(payment, ai, email, voice, voiceProvider) {
  const fields = [];
  fields.push(
    {
      key: "NEXT_PUBLIC_SUPABASE_URL",
      label: apiKeyLabel("NEXT_PUBLIC_SUPABASE_URL")
    },
    {
      key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      label: apiKeyLabel("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
    },
    { key: "SUPABASE_SECRET_KEY", label: apiKeyLabel("SUPABASE_SECRET_KEY") }
  );
  switch (payment) {
    case "stripe":
      fields.push(
        { key: "STRIPE_SECRET_KEY", label: apiKeyLabel("STRIPE_SECRET_KEY") },
        {
          key: "STRIPE_PUBLISHABLE_KEY",
          label: apiKeyLabel("STRIPE_PUBLISHABLE_KEY")
        }
      );
      break;
    case "polar":
      fields.push({
        key: "POLAR_ACCESS_TOKEN",
        label: apiKeyLabel("POLAR_ACCESS_TOKEN")
      });
      break;
    case "lemon-squeezy":
      fields.push(
        {
          key: "LEMONSQUEEZY_API_KEY",
          label: apiKeyLabel("LEMONSQUEEZY_API_KEY")
        },
        {
          key: "LEMONSQUEEZY_STORE_ID",
          label: apiKeyLabel("LEMONSQUEEZY_STORE_ID")
        }
      );
      break;
    case "dodo":
      fields.push({ key: "DODO_API_KEY", label: apiKeyLabel("DODO_API_KEY") });
      break;
    case "creem":
      fields.push({
        key: "CREEM_API_KEY",
        label: apiKeyLabel("CREEM_API_KEY")
      });
      break;
  }
  switch (ai) {
    case "gemini":
      fields.push({
        key: "GEMINI_API_KEY",
        label: apiKeyLabel("GEMINI_API_KEY")
      });
      break;
    case "openai":
      fields.push({
        key: "OPENAI_API_KEY",
        label: apiKeyLabel("OPENAI_API_KEY")
      });
      break;
    case "anthropic":
      fields.push({
        key: "ANTHROPIC_API_KEY",
        label: apiKeyLabel("ANTHROPIC_API_KEY")
      });
      break;
    case "deepseek":
      fields.push({
        key: "DEEPSEEK_API_KEY",
        label: apiKeyLabel("DEEPSEEK_API_KEY")
      });
      break;
  }
  switch (email) {
    case "resend":
      fields.push({
        key: "RESEND_API_KEY",
        label: apiKeyLabel("RESEND_API_KEY")
      });
      break;
    case "postmark":
      fields.push({
        key: "POSTMARK_API_KEY",
        label: apiKeyLabel("POSTMARK_API_KEY")
      });
      break;
    case "sendgrid":
      fields.push({
        key: "SENDGRID_API_KEY",
        label: apiKeyLabel("SENDGRID_API_KEY")
      });
      break;
    case "brevo":
      fields.push({
        key: "BREVO_API_KEY",
        label: apiKeyLabel("BREVO_API_KEY")
      });
      break;
  }
  if (voice) {
    if (voiceProvider === "elevenlabs") {
      fields.push({
        key: "ELEVENLABS_API_KEY",
        label: apiKeyLabel("ELEVENLABS_API_KEY")
      });
    } else if (voiceProvider === "murf") {
      fields.push({
        key: "MURFAI_API_KEY",
        label: apiKeyLabel("MURFAI_API_KEY")
      });
    }
  }
  fields.push(
    {
      key: "UPSTASH_REDIS_REST_URL",
      label: apiKeyLabel("UPSTASH_REDIS_REST_URL")
    },
    {
      key: "UPSTASH_REDIS_REST_TOKEN",
      label: apiKeyLabel("UPSTASH_REDIS_REST_TOKEN")
    }
  );
  return fields;
}
var TOTAL_STEPS = 4;
async function runPrompts(projectNameArg, options = {}) {
  const { useDefaults = false, skipValidation = false, resumeFrom, resumeGroups = 0 } = options;
  if (useDefaults) {
    return {
      ...DEFAULTS,
      projectName: projectNameArg ?? DEFAULTS.projectName,
      displayName: toDisplayName(projectNameArg ?? DEFAULTS.projectName),
      voiceProvider: "elevenlabs"
    };
  }
  const projectDir = resolve(process.cwd());
  let identityResult;
  if (resumeGroups >= 1 && resumeFrom) {
    identityResult = {
      projectName: resumeFrom.projectName ?? DEFAULTS.projectName,
      displayName: resumeFrom.displayName ?? DEFAULTS.displayName,
      supportEmail: resumeFrom.supportEmail ?? DEFAULTS.supportEmail
    };
    p.log.info(`Restored: Project "${identityResult.projectName}"`);
  } else {
    p.log.step(stepHeader(1, TOTAL_STEPS, "Project Identity"));
    const identity = await p.group(
      {
        projectName: () => p.text({
          message: PROJECT_NAME_MSG,
          placeholder: PROJECT_NAME_PLACEHOLDER,
          defaultValue: projectNameArg ?? PROJECT_NAME_PLACEHOLDER,
          validate: validateProjectName
        }),
        displayName: ({ results }) => p.text({
          message: DISPLAY_NAME_MSG,
          defaultValue: toDisplayName(
            results.projectName ?? PROJECT_NAME_PLACEHOLDER
          ),
          placeholder: DISPLAY_NAME_HINT
        }),
        supportEmail: () => p.text({
          message: SUPPORT_EMAIL_MSG,
          placeholder: "you@example.com",
          validate: validateEmail
        })
      },
      { onCancel }
    );
    identityResult = {
      projectName: identity.projectName,
      displayName: identity.displayName,
      supportEmail: identity.supportEmail
    };
    saveCheckpoint(projectDir, 1, identityResult);
  }
  let infraResult;
  if (resumeGroups >= 2 && resumeFrom) {
    infraResult = {
      paymentProvider: resumeFrom.paymentProvider ?? DEFAULTS.paymentProvider,
      aiProvider: resumeFrom.aiProvider ?? DEFAULTS.aiProvider,
      emailProvider: resumeFrom.emailProvider ?? DEFAULTS.emailProvider,
      orgsEnabled: resumeFrom.orgsEnabled ?? DEFAULTS.orgsEnabled,
      voiceEnabled: resumeFrom.voiceEnabled ?? DEFAULTS.voiceEnabled,
      voiceProvider: resumeFrom.voiceProvider ?? DEFAULTS.voiceProvider
    };
    p.log.info(
      `Restored: ${infraResult.paymentProvider} / ${infraResult.aiProvider} / ${infraResult.emailProvider}`
    );
  } else {
    p.log.step(stepHeader(2, TOTAL_STEPS, "Infrastructure"));
    const infra = await p.group(
      {
        paymentProvider: () => p.select({
          message: PAYMENT_PROVIDER_MSG,
          options: [...PAYMENT_PROVIDERS],
          initialValue: "stripe"
        }),
        aiProvider: () => p.select({
          message: AI_PROVIDER_MSG,
          options: [...AI_PROVIDERS],
          initialValue: "gemini"
        }),
        emailProvider: () => p.select({
          message: EMAIL_PROVIDER_MSG,
          options: [...EMAIL_PROVIDERS],
          initialValue: "resend"
        }),
        orgsEnabled: () => p.confirm({
          message: ORGS_MSG,
          initialValue: true
        }),
        voiceEnabled: () => p.confirm({
          message: VOICE_MSG,
          initialValue: false
        }),
        voiceProvider: ({ results }) => results.voiceEnabled ? p.select({
          message: VOICE_PROVIDER_MSG,
          options: [...VOICE_PROVIDERS],
          initialValue: "elevenlabs"
        }) : Promise.resolve("elevenlabs")
      },
      { onCancel }
    );
    infraResult = {
      paymentProvider: infra.paymentProvider,
      aiProvider: infra.aiProvider,
      emailProvider: infra.emailProvider,
      orgsEnabled: infra.orgsEnabled,
      voiceEnabled: infra.voiceEnabled,
      voiceProvider: infra.voiceProvider
    };
    if (!infraResult.orgsEnabled) {
      p.log.info(ORGS_DISABLED_NOTE);
    }
    if (infraResult.voiceEnabled) {
      p.log.info(VOICE_ENABLED_NOTE);
    }
    saveCheckpoint(projectDir, 2, { ...identityResult, ...infraResult });
  }
  p.log.step(stepHeader(3, TOTAL_STEPS, "API Keys"));
  const requiredKeys = getRequiredApiKeys(
    infraResult.paymentProvider,
    infraResult.aiProvider,
    infraResult.emailProvider,
    infraResult.voiceEnabled,
    infraResult.voiceProvider
  );
  p.log.info(`Enter your API keys. ${API_KEY_SKIP_HINT}`);
  const apiKeys = {};
  const totalKeys = requiredKeys.length;
  for (let i = 0; i < requiredKeys.length; i++) {
    const field = requiredKeys[i];
    const value = await p.password({
      message: keyProgress(i + 1, totalKeys, field.label),
      mask: "*"
    });
    if (p.isCancel(value)) {
      throw new CancelError();
    }
    apiKeys[field.key] = value;
  }
  if (!skipValidation) {
    p.log.step(stepHeader(4, TOTAL_STEPS, "Validation"));
    const results = validateApiKeys(apiKeys);
    const failures = results.filter((r) => !r.valid && r.message !== "Skipped (empty)");
    if (failures.length === 0) {
      p.log.success(VALIDATION_PASS);
    } else {
      for (const f of failures) {
        p.log.warn(`${f.key}: ${f.message}`);
      }
      p.log.warn(VALIDATION_WARN);
    }
  }
  return {
    projectName: identityResult.projectName,
    displayName: identityResult.displayName,
    supportEmail: identityResult.supportEmail,
    paymentProvider: infraResult.paymentProvider,
    aiProvider: infraResult.aiProvider,
    emailProvider: infraResult.emailProvider,
    orgsEnabled: infraResult.orgsEnabled,
    voiceEnabled: infraResult.voiceEnabled,
    voiceProvider: infraResult.voiceProvider,
    apiKeys
  };
}

// src/env-parser.ts
import { readFileSync as readFileSync2 } from "fs";
function parseEnvString(content) {
  const entries = {};
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'")) {
      value = value.slice(1, -1);
    }
    entries[key] = value;
  }
  return entries;
}
function parseEnvFile(filePath) {
  const raw = readFileSync2(filePath, "utf-8");
  return parseEnvString(raw);
}
function mergeEnvContent(existingContent, newContent) {
  const existingEntries = parseEnvString(existingContent);
  const newEntries = parseEnvString(newContent);
  const added = [];
  const updated = [];
  const preserved = [];
  for (const [key, newValue] of Object.entries(newEntries)) {
    if (!(key in existingEntries)) {
      added.push(key);
    } else if (existingEntries[key] && existingEntries[key] !== newValue) {
      preserved.push(key);
    } else if (!existingEntries[key] && newValue) {
      updated.push(key);
    }
  }
  let result = existingContent;
  for (const key of updated) {
    const regex = new RegExp(`^(${escapeRegex(key)})=(.*)$`, "m");
    result = result.replace(regex, `$1=${newEntries[key]}`);
  }
  if (added.length > 0) {
    result += "\n\n# \u2500\u2500\u2500 Added by setup-wizard \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n";
    for (const key of added) {
      result += `${key}=${newEntries[key]}
`;
    }
  }
  return { content: result, added, updated, preserved };
}
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// src/generator.ts
import {
  writeFileSync as writeFileSync2,
  mkdirSync as mkdirSync2,
  existsSync as existsSync2,
  readFileSync as readFileSync3,
  copyFileSync
} from "fs";
import { join as join2 } from "path";
var PLACEHOLDERS = {
  NEXT_PUBLIC_SUPABASE_URL: "https://your-project.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_your_key_here",
  SUPABASE_SECRET_KEY: "sb_secret_your_key_here",
  STRIPE_SECRET_KEY: "sk_test_your_stripe_secret_key_here",
  STRIPE_PUBLISHABLE_KEY: "pk_test_your_stripe_publishable_key_here",
  POLAR_ACCESS_TOKEN: "your_polar_access_token_here",
  LEMONSQUEEZY_API_KEY: "your_lemonsqueezy_api_key_here",
  LEMONSQUEEZY_STORE_ID: "your_lemonsqueezy_store_id_here",
  DODO_API_KEY: "your_dodo_api_key_here",
  CREEM_API_KEY: "your_creem_api_key_here",
  GEMINI_API_KEY: "your_gemini_api_key_here",
  OPENAI_API_KEY: "sk_your_openai_api_key_here",
  ANTHROPIC_API_KEY: "sk-ant-your_anthropic_api_key_here",
  DEEPSEEK_API_KEY: "sk_your_deepseek_api_key_here",
  RESEND_API_KEY: "re_your_resend_api_key_here",
  POSTMARK_API_KEY: "your_postmark_api_key_here",
  SENDGRID_API_KEY: "your_sendgrid_api_key_here",
  BREVO_API_KEY: "your_brevo_api_key_here",
  ELEVENLABS_API_KEY: "your_elevenlabs_api_key_here",
  MURFAI_API_KEY: "your_murfai_api_key_here",
  UPSTASH_REDIS_REST_URL: "https://your-redis.upstash.io",
  UPSTASH_REDIS_REST_TOKEN: "your_upstash_redis_token_here"
};
function buildEnvLines(answers, usePlaceholders) {
  const k = (key) => {
    if (usePlaceholders) {
      return PLACEHOLDERS[key] ?? "your_value_here";
    }
    return answers.apiKeys[key] ?? "";
  };
  const lines = [];
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " APPLICATION" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ key: "NEXT_PUBLIC_APP_URL", value: "http://localhost:3000" });
  lines.push({ key: "NEXT_PUBLIC_APP_NAME", value: answers.displayName });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " SECURITY" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({
    comment: " Generate strong secrets for production: openssl rand -base64 32"
  });
  lines.push({
    key: "CSRF_SECRET",
    value: "dev_secret_csrf_do_not_use_in_prod"
  });
  lines.push({
    key: "NEXT_AUTH_SECRET",
    value: "dev_secret_next_auth_do_not_use_in_prod"
  });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " ENVIRONMENT" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ key: "NODE_ENV", value: "development" });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " SUPABASE" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({
    key: "NEXT_PUBLIC_SUPABASE_URL",
    value: k("NEXT_PUBLIC_SUPABASE_URL")
  });
  lines.push({
    key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    value: k("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
  });
  lines.push({ key: "SUPABASE_SECRET_KEY", value: k("SUPABASE_SECRET_KEY") });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " DATABASE" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({
    comment: " Get from: Supabase Dashboard > Settings > Database > Connection string"
  });
  lines.push({ key: "DATABASE_URL", value: "" });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " PAYMENT PROVIDER" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ key: "PAYMENT_PROVIDER", value: answers.paymentProvider });
  lines.push({ blank: true });
  switch (answers.paymentProvider) {
    case "stripe":
      lines.push({ key: "STRIPE_SECRET_KEY", value: k("STRIPE_SECRET_KEY") });
      lines.push({
        key: "STRIPE_PUBLISHABLE_KEY",
        value: k("STRIPE_PUBLISHABLE_KEY")
      });
      lines.push({
        comment: " Add webhook secret and price IDs from your Stripe dashboard"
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
      lines.push({ key: "POLAR_ACCESS_TOKEN", value: k("POLAR_ACCESS_TOKEN") });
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
        value: k("LEMONSQUEEZY_API_KEY")
      });
      lines.push({
        key: "LEMONSQUEEZY_STORE_ID",
        value: k("LEMONSQUEEZY_STORE_ID")
      });
      lines.push({ key: "LEMONSQUEEZY_TEST_MODE", value: "true" });
      lines.push({ key: "LEMONSQUEEZY_WEBHOOK_SECRET", value: "" });
      lines.push({
        key: "LEMONSQUEEZY_TIER_TWO_MONTHLY_VARIANT_ID",
        value: ""
      });
      lines.push({ key: "LEMONSQUEEZY_TIER_TWO_YEARLY_VARIANT_ID", value: "" });
      lines.push({
        key: "LEMONSQUEEZY_TIER_TWO_LIFETIME_VARIANT_ID",
        value: ""
      });
      lines.push({
        key: "LEMONSQUEEZY_TIER_THREE_MONTHLY_VARIANT_ID",
        value: ""
      });
      lines.push({
        key: "LEMONSQUEEZY_TIER_THREE_YEARLY_VARIANT_ID",
        value: ""
      });
      lines.push({
        key: "LEMONSQUEEZY_TIER_THREE_LIFETIME_VARIANT_ID",
        value: ""
      });
      break;
    case "dodo":
      lines.push({ key: "DODO_API_KEY", value: k("DODO_API_KEY") });
      lines.push({ key: "DODO_ENVIRONMENT", value: "test_mode" });
      lines.push({ key: "DODO_WEBHOOK_KEY", value: "" });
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
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " EMAIL PROVIDER" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ key: "EMAIL_PROVIDER", value: answers.emailProvider });
  const emailKeyMap = {
    resend: "RESEND_API_KEY",
    postmark: "POSTMARK_API_KEY",
    sendgrid: "SENDGRID_API_KEY",
    brevo: "BREVO_API_KEY"
  };
  lines.push({
    key: emailKeyMap[answers.emailProvider],
    value: k(emailKeyMap[answers.emailProvider])
  });
  lines.push({ key: "EMAIL_FROM", value: `noreply@yourdomain.com` });
  lines.push({ key: "EMAIL_FROM_NAME", value: answers.displayName });
  lines.push({ key: "EMAIL_REPLY_TO", value: answers.supportEmail });
  lines.push({ key: "SECURITY_ALERT_EMAIL", value: answers.supportEmail });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " AI SERVICES" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ key: "AI_PROVIDER", value: answers.aiProvider });
  if (answers.aiProvider === "anthropic" || answers.aiProvider === "deepseek") {
    lines.push({ key: "EMBEDDING_PROVIDER", value: "gemini" });
  }
  const aiKeyMap = {
    gemini: "GEMINI_API_KEY",
    openai: "OPENAI_API_KEY",
    anthropic: "ANTHROPIC_API_KEY",
    deepseek: "DEEPSEEK_API_KEY"
  };
  lines.push({
    key: aiKeyMap[answers.aiProvider],
    value: k(aiKeyMap[answers.aiProvider])
  });
  if (answers.voiceEnabled) {
    lines.push({ blank: true });
    lines.push({
      comment: "=============================================================================="
    });
    lines.push({ comment: " VOICE PROVIDER" });
    lines.push({
      comment: "=============================================================================="
    });
    lines.push({ key: "VOICE_PROVIDER", value: answers.voiceProvider });
    if (answers.voiceProvider === "murf") {
      lines.push({ key: "MURFAI_API_KEY", value: k("MURFAI_API_KEY") });
    } else {
      lines.push({ key: "ELEVENLABS_API_KEY", value: k("ELEVENLABS_API_KEY") });
    }
  }
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " ANALYTICS (Universal Adapter)" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({
    comment: " Provider: datafast | google | mixpanel | posthog | plausible | pirsch | umami | vercel | vemetric"
  });
  lines.push({ comment: " NEXT_EXTERNAL_ANALYTICS_PROVIDER=datafast" });
  lines.push({ comment: " NEXT_PUBLIC_DATAFAST_WEBSITE_ID=dfid_..." });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " UPSTASH (Rate Limiting & Scheduled Tasks)" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({
    key: "UPSTASH_REDIS_REST_URL",
    value: k("UPSTASH_REDIS_REST_URL")
  });
  lines.push({
    key: "UPSTASH_REDIS_REST_TOKEN",
    value: k("UPSTASH_REDIS_REST_TOKEN")
  });
  lines.push({ blank: true });
  lines.push({ comment: " QStash (for scheduled background tasks)" });
  lines.push({ comment: " Get keys from: https://console.upstash.com/qstash" });
  lines.push({ comment: " QSTASH_TOKEN=" });
  lines.push({ comment: " QSTASH_CURRENT_SIGNING_KEY=" });
  lines.push({ comment: " QSTASH_NEXT_SIGNING_KEY=" });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " SENTRY (Error Monitoring & Performance)" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " Get DSN from: https://sentry.io" });
  lines.push({ comment: " SENTRY_DSN=" });
  lines.push({ comment: " NEXT_PUBLIC_SENTRY_DSN=" });
  lines.push({ comment: " SENTRY_AUTH_TOKEN=" });
  lines.push({ comment: " SENTRY_SEND_PII=false" });
  lines.push({ comment: " NEXT_PUBLIC_SENTRY_SEND_PII=false" });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " TRIGGER.DEV (Background Jobs)" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " Get project ID from: https://cloud.trigger.dev" });
  lines.push({ comment: " TRIGGER_PROJECT_ID=proj_..." });
  lines.push({ blank: true });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " END-TO-END TESTING (Playwright)" });
  lines.push({
    comment: "=============================================================================="
  });
  lines.push({ comment: " TEST_USER_EMAIL=" });
  lines.push({ comment: " TEST_USER_PASSWORD=" });
  lines.push({ blank: true });
  return lines;
}
function serializeEnvLines(lines) {
  return lines.map((line) => {
    if (line.blank) return "";
    if (line.comment != null) return `# ${line.comment}`;
    if (line.key != null) return `${line.key}=${line.value ?? ""}`;
    return "";
  }).join("\n");
}
function generateEnvContent(answers) {
  const lines = buildEnvLines(answers, false);
  return serializeEnvLines(lines);
}
function generateEnvExampleContent(answers) {
  const lines = buildEnvLines(answers, true);
  return serializeEnvLines(lines);
}
function generateOrgsPatch() {
  return [
    "// lib/config/app.ts \u2014 set organizations to false",
    "// Find this line:",
    "//   organizations: true,",
    "// Replace with:",
    "//   organizations: false,",
    "",
    ORGS_PATCH_NOTE
  ].join("\n");
}
function writeEnvFiles(projectDir, answers, options = {}, conflictAction) {
  const result = {
    filesWritten: [],
    backedUp: [],
    merged: [],
    skipped: []
  };
  if (options.dryRun) {
    result.filesWritten.push(".env.local (dry-run)");
    result.filesWritten.push(".env.local.example (dry-run)");
    return result;
  }
  const envPath = join2(projectDir, ".env.local");
  const examplePath = join2(projectDir, ".env.local.example");
  const newContent = generateEnvContent(answers);
  if (existsSync2(envPath)) {
    const action = conflictAction ?? (options.overwrite ? "overwrite" : "abort");
    switch (action) {
      case "merge": {
        try {
          const existing = readFileSync3(envPath, "utf-8");
          const merged = mergeEnvContent(existing, newContent);
          writeFileSync2(envPath, merged.content, "utf-8");
          result.merged.push(".env.local");
          result.filesWritten.push(".env.local (merged)");
        } catch (err) {
          throw new FileSystemError("merge", envPath, err instanceof Error ? err : void 0);
        }
        break;
      }
      case "backup": {
        const timestamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
        const backupPath = join2(projectDir, `.env.local.backup.${timestamp}`);
        try {
          copyFileSync(envPath, backupPath);
          result.backedUp.push(backupPath);
          writeFileSync2(envPath, newContent, "utf-8");
          result.filesWritten.push(".env.local");
        } catch (err) {
          throw new FileSystemError("backup", envPath, err instanceof Error ? err : void 0);
        }
        break;
      }
      case "overwrite": {
        try {
          writeFileSync2(envPath, newContent, "utf-8");
          result.filesWritten.push(".env.local");
        } catch (err) {
          throw new FileSystemError("write", envPath, err instanceof Error ? err : void 0);
        }
        break;
      }
      case "abort":
      default:
        result.skipped.push(".env.local");
        break;
    }
  } else {
    try {
      writeFileSync2(envPath, newContent, "utf-8");
      result.filesWritten.push(".env.local");
    } catch (err) {
      throw new FileSystemError("write", envPath, err instanceof Error ? err : void 0);
    }
  }
  try {
    writeFileSync2(examplePath, generateEnvExampleContent(answers), "utf-8");
    result.filesWritten.push(".env.local.example");
  } catch (err) {
    throw new FileSystemError("write", examplePath, err instanceof Error ? err : void 0);
  }
  if (!answers.orgsEnabled) {
    try {
      const patchDir = join2(projectDir, "lib", "config");
      mkdirSync2(patchDir, { recursive: true });
      const patchPath = join2(patchDir, "app.ts.patch");
      writeFileSync2(patchPath, generateOrgsPatch(), "utf-8");
      result.filesWritten.push("lib/config/app.ts.patch");
    } catch (err) {
      throw new FileSystemError("write", "lib/config/app.ts.patch", err instanceof Error ? err : void 0);
    }
  }
  return result;
}
function hasExistingEnvFile(projectDir) {
  return existsSync2(join2(projectDir, ".env.local"));
}

// src/installer.ts
import * as p2 from "@clack/prompts";

// src/exec.ts
import { spawn } from "child_process";
function runCommand(command, args, options) {
  return new Promise((resolve3) => {
    const startTime = performance.now();
    const stdoutChunks = [];
    const stderrChunks = [];
    let timedOut = false;
    const isWindows = process.platform === "win32";
    const needsShell = isWindows && /^(npm|npx)$/i.test(command);
    const proc = spawn(command, args, {
      cwd: options.cwd,
      stdio: "pipe",
      shell: needsShell
    });
    proc.stdout.on("data", (chunk) => {
      const text2 = chunk.toString();
      stdoutChunks.push(text2);
      if (options.onOutput) {
        for (const line of text2.split("\n").filter(Boolean)) {
          options.onOutput(line);
        }
      }
    });
    proc.stderr.on("data", (chunk) => {
      stderrChunks.push(chunk.toString());
    });
    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill("SIGTERM");
      setTimeout(() => {
        try {
          proc.kill("SIGKILL");
        } catch {
        }
      }, 5e3);
    }, options.timeout);
    proc.on("close", (code) => {
      clearTimeout(timer);
      resolve3({
        exitCode: code,
        stdout: stdoutChunks.join(""),
        stderr: stderrChunks.join(""),
        timedOut,
        elapsed: performance.now() - startTime
      });
    });
    proc.on("error", (err) => {
      clearTimeout(timer);
      resolve3({
        exitCode: 1,
        stdout: stdoutChunks.join(""),
        stderr: err.message,
        timedOut: false,
        elapsed: performance.now() - startTime
      });
    });
  });
}
function formatElapsed(ms) {
  if (ms < 1e3) return `${Math.round(ms)}ms`;
  const seconds = ms / 1e3;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  return `${minutes}m ${remainingSeconds}s`;
}

// src/installer.ts
async function runNpmInstall(projectDir) {
  const s = p2.spinner();
  s.start(INSTALLING_DEPS);
  const result = await runCommand("npm", ["install"], {
    cwd: projectDir,
    timeout: 3e5
    // 5 minutes
  });
  if (result.timedOut) {
    s.stop(`${INSTALL_FAIL} (timed out after ${formatElapsed(result.elapsed)})`);
    return false;
  }
  if (result.exitCode !== 0) {
    s.stop(INSTALL_FAIL);
    const errorLines = result.stderr.trim().split("\n").slice(-5).join("\n");
    if (errorLines) {
      p2.log.error(errorLines);
    }
    return false;
  }
  s.stop(`${INSTALL_SUCCESS} (${formatElapsed(result.elapsed)})`);
  return true;
}
async function runDbPush(projectDir) {
  const shouldPush = await p2.confirm({
    message: DB_PUSH_PROMPT,
    initialValue: true
  });
  if (p2.isCancel(shouldPush)) {
    throw new CancelError();
  }
  if (!shouldPush) {
    return false;
  }
  const installSpinner = p2.spinner();
  installSpinner.start(SUPABASE_CLI_INSTALLING);
  const installResult = await runCommand(
    "npm",
    ["install", "--save-dev", "supabase@latest"],
    { cwd: projectDir, timeout: 12e4 }
  );
  if (installResult.exitCode !== 0 || installResult.timedOut) {
    installSpinner.stop(SUPABASE_CLI_FAIL);
    const errorLines = installResult.stderr.trim().split("\n").slice(-3).join("\n");
    if (errorLines) {
      p2.log.error(errorLines);
    }
    return false;
  }
  installSpinner.stop(`${SUPABASE_CLI_INSTALLED} (${formatElapsed(installResult.elapsed)})`);
  const s = p2.spinner();
  s.start(DB_PUSHING);
  const pushResult = await runCommand("npx", ["supabase", "db", "push"], {
    cwd: projectDir,
    timeout: 18e4
    // 3 minutes
  });
  if (pushResult.exitCode !== 0 || pushResult.timedOut) {
    s.stop(DB_PUSH_FAIL);
    const errorLines = pushResult.stderr.trim().split("\n").slice(-5).join("\n");
    if (errorLines) {
      p2.log.error(errorLines);
    }
    return false;
  }
  s.stop(`${DB_PUSH_SUCCESS} (${formatElapsed(pushResult.elapsed)})`);
  return true;
}
async function runPostSetup(projectDir, answers, options) {
  if (!options.skipInstall) {
    await runNpmInstall(projectDir);
  }
  const hasSupabaseKeys = answers.apiKeys["NEXT_PUBLIC_SUPABASE_URL"] && answers.apiKeys["SUPABASE_SECRET_KEY"];
  if (!options.skipDb && hasSupabaseKeys) {
    await runDbPush(projectDir);
  }
  if (!answers.orgsEnabled) {
    p2.log.warn(ORGS_PATCH_NOTE);
  }
  const summary = summaryBox({
    projectName: answers.projectName,
    paymentProvider: answers.paymentProvider,
    aiProvider: answers.aiProvider,
    emailProvider: answers.emailProvider,
    orgsEnabled: answers.orgsEnabled,
    voiceEnabled: answers.voiceEnabled
  });
  p2.note(summary, "Setup Complete");
}

// src/presets.ts
var PRESETS = {
  minimal: {
    id: "minimal",
    label: "Minimal",
    description: "Bare-bones setup \u2014 Stripe + Gemini + Resend, no orgs, no voice",
    paymentProvider: "stripe",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: false,
    voiceEnabled: false,
    voiceProvider: "elevenlabs"
  },
  indie: {
    id: "indie",
    label: "Indie Hacker",
    description: "Solo founder stack \u2014 Stripe + Gemini + Resend, orgs enabled",
    paymentProvider: "stripe",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs"
  },
  starter: {
    id: "starter",
    label: "Starter",
    description: "Quick start \u2014 Polar (MoR) + Gemini + Resend, orgs enabled",
    paymentProvider: "polar",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs"
  },
  eu: {
    id: "eu",
    label: "EU Founder",
    description: "EU-optimized \u2014 Polar (MoR) + Gemini + Brevo, GDPR-friendly",
    paymentProvider: "polar",
    aiProvider: "gemini",
    emailProvider: "brevo",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs"
  },
  agency: {
    id: "agency",
    label: "Agency",
    description: "Full-featured \u2014 Stripe + OpenAI + SendGrid, orgs + voice enabled",
    paymentProvider: "stripe",
    aiProvider: "openai",
    emailProvider: "sendgrid",
    orgsEnabled: true,
    voiceEnabled: true,
    voiceProvider: "elevenlabs"
  },
  enterprise: {
    id: "enterprise",
    label: "Enterprise",
    description: "Enterprise-grade \u2014 Stripe + Anthropic + Postmark, orgs + voice",
    paymentProvider: "stripe",
    aiProvider: "anthropic",
    emailProvider: "postmark",
    orgsEnabled: true,
    voiceEnabled: true,
    voiceProvider: "elevenlabs"
  }
};
function getPreset(name) {
  return PRESETS[name.toLowerCase()] ?? null;
}
function getPresetNames() {
  return Object.keys(PRESETS);
}
function applyPreset(preset, projectName, displayName, supportEmail) {
  return {
    projectName,
    displayName,
    supportEmail,
    paymentProvider: preset.paymentProvider,
    aiProvider: preset.aiProvider,
    emailProvider: preset.emailProvider,
    orgsEnabled: preset.orgsEnabled,
    voiceEnabled: preset.voiceEnabled,
    voiceProvider: preset.voiceProvider,
    apiKeys: {}
  };
}
function formatPresetHelp() {
  return Object.values(PRESETS).map((p4) => `  ${p4.id.padEnd(12)} ${p4.description}`).join("\n");
}

// src/index.ts
process.on("SIGINT", () => {
  p3.cancel("Interrupted.");
  process.exit(130);
});
var program = new Command();
program.name("setup-wizard").description(
  "Interactive setup wizard \u2014 get your MVP up & running in minutes."
).version(VERSION, "-v, --version").argument("[project-name]", "Project directory name").option("--skip-install", "Skip npm install step").option("--skip-db", "Skip Supabase schema push").option("--skip-validation", "Skip API key format validation").option("--yes", "Accept all defaults (non-interactive mode for CI)").option("--dry-run", "Preview generated files without writing to disk").option("--overwrite", "Overwrite existing .env.local without prompting").option("--resume", "Resume from a previous interrupted session").option("--preset <name>", `Use a preset configuration (${getPresetNames().join(", ")})`).option("--from-env <path>", "Import API keys from an existing .env file").addHelpText("after", `
Available presets:
${formatPresetHelp()}`).action(
  async (projectNameArg, options) => {
    const startTime = performance.now();
    try {
      p3.intro(INTRO_BANNER);
      if (options.preset) {
        const preset = getPreset(options.preset);
        if (!preset) {
          p3.log.error(
            `Unknown preset "${options.preset}". Available: ${getPresetNames().join(", ")}`
          );
          process.exit(1);
        }
      }
      let importedKeys = {};
      if (options.fromEnv) {
        const envPath = resolve2(options.fromEnv);
        if (!existsSync3(envPath)) {
          p3.log.error(`File not found: ${envPath}`);
          process.exit(1);
        }
        importedKeys = parseEnvFile(envPath);
        const keyCount = Object.keys(importedKeys).filter((k) => importedKeys[k]).length;
        p3.log.info(`Imported ${keyCount} keys from ${options.fromEnv}`);
      }
      let resumeFrom;
      let resumeGroups = 0;
      if (options.resume && hasCheckpoint()) {
        const checkpoint = loadCheckpoint();
        if (checkpoint) {
          const shouldResume = await p3.confirm({
            message: RESUME_FOUND_MSG,
            initialValue: true
          });
          if (p3.isCancel(shouldResume)) {
            throw new CancelError();
          }
          if (shouldResume) {
            resumeFrom = checkpoint.partialAnswers;
            resumeGroups = checkpoint.completedGroups;
            p3.log.info(
              `Resuming from step ${resumeGroups + 1} (${resumeGroups} group${resumeGroups === 1 ? "" : "s"} restored)`
            );
          } else {
            clearCheckpoint();
            p3.log.info(RESUME_CLEARED);
          }
        }
      }
      let answers;
      if (options.preset) {
        const preset = getPreset(options.preset);
        const projectName = projectNameArg ?? "my-saas";
        const displayName = projectName.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
        answers = applyPreset(
          preset,
          projectName,
          displayName,
          "support@example.com"
        );
        p3.log.info(
          `Using preset: ${preset.label} (${preset.paymentProvider}/${preset.aiProvider}/${preset.emailProvider})`
        );
      } else {
        answers = await runPrompts(projectNameArg, {
          useDefaults: options.yes,
          skipValidation: options.skipValidation,
          resumeFrom,
          resumeGroups
        });
      }
      if (Object.keys(importedKeys).length > 0) {
        answers.apiKeys = { ...answers.apiKeys, ...importedKeys };
      }
      const projectDir = resolve2(process.cwd());
      if (options.dryRun) {
        p3.log.step("Dry-run mode \u2014 previewing generated files:");
        console.log("\n\u2500\u2500 .env.local \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n");
        console.log(generateEnvContent(answers));
        console.log("\n\u2500\u2500 .env.local.example \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n");
        console.log(generateEnvExampleContent(answers));
        clearCheckpoint();
        p3.outro(`${elapsedMessage(performance.now() - startTime)} (dry-run)`);
        return;
      }
      let conflictAction;
      if (hasExistingEnvFile(projectDir) && !options.overwrite && !options.yes) {
        const action = await p3.select({
          message: ENV_CONFLICT_MSG,
          options: [...ENV_CONFLICT_OPTIONS]
        });
        if (p3.isCancel(action)) {
          throw new CancelError();
        }
        conflictAction = action;
      } else if (options.overwrite) {
        conflictAction = "overwrite";
      }
      const writeResult = writeEnvFiles(projectDir, answers, {
        dryRun: false,
        overwrite: options.overwrite
      }, conflictAction);
      for (const file of writeResult.filesWritten) {
        p3.log.success(`Created ${file}`);
      }
      for (const file of writeResult.backedUp) {
        p3.log.info(`Backed up \u2192 ${file}`);
      }
      for (const file of writeResult.skipped) {
        p3.log.warn(`Skipped ${file} (already exists)`);
      }
      if (!options.yes) {
        await runPostSetup(projectDir, answers, {
          skipInstall: options.skipInstall ?? false,
          skipDb: options.skipDb ?? false
        });
      }
      clearCheckpoint();
      p3.outro(
        `${elapsedMessage(performance.now() - startTime)}  ${OUTRO_SUCCESS}`
      );
    } catch (err) {
      if (err instanceof CancelError) {
        p3.cancel("Setup cancelled.");
        process.exit(0);
      }
      if (err instanceof SetupWizardError) {
        p3.log.error(err.message);
        if (err.remediation) {
          p3.log.info(`\u{1F4A1} ${err.remediation}`);
        }
        process.exit(1);
      }
      p3.log.error("An unexpected error occurred:");
      console.error(err);
      process.exit(1);
    }
  }
);
program.parse();

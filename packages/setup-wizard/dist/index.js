#!/usr/bin/env node

// src/index.ts
import { Command } from "commander";
import * as p3 from "@clack/prompts";
import { resolve } from "path";

// src/messages.ts
import pc from "picocolors";
var BRAND = "setup-wizard";
var VERSION = "1.0.0";
var INTRO_BANNER = `${pc.bgCyan(pc.black(` ${BRAND} v${VERSION} `))}`;
var OUTRO_SUCCESS = `Problems? ${pc.underline(pc.cyan("https://vibe44.com/docs"))}`;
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
function summaryBox(opts) {
  return [
    `\u2705 ${pc.bold(opts.projectName)} is ready.`,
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
    `Docs: ${pc.underline(pc.cyan("https://vibe44.com/docs"))}`
  ].join("\n");
}

// src/prompts.ts
import * as p from "@clack/prompts";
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
async function runPrompts(projectNameArg, useDefaults = false) {
  if (useDefaults) {
    return {
      ...DEFAULTS,
      projectName: projectNameArg ?? DEFAULTS.projectName,
      displayName: toDisplayName(projectNameArg ?? DEFAULTS.projectName),
      voiceProvider: "elevenlabs"
    };
  }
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
    {
      onCancel: () => {
        p.cancel("Setup cancelled.");
        process.exit(0);
      }
    }
  );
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
    {
      onCancel: () => {
        p.cancel("Setup cancelled.");
        process.exit(0);
      }
    }
  );
  if (!infra.orgsEnabled) {
    p.log.info(ORGS_DISABLED_NOTE);
  }
  if (infra.voiceEnabled) {
    p.log.info(VOICE_ENABLED_NOTE);
  }
  const requiredKeys = getRequiredApiKeys(
    infra.paymentProvider,
    infra.aiProvider,
    infra.emailProvider,
    infra.voiceEnabled,
    infra.voiceProvider
  );
  p.log.info(`Enter your API keys. ${API_KEY_SKIP_HINT}`);
  const apiKeys = {};
  for (const field of requiredKeys) {
    const value = await p.password({
      message: field.label,
      mask: "*"
    });
    if (p.isCancel(value)) {
      p.cancel("Setup cancelled.");
      process.exit(0);
    }
    apiKeys[field.key] = value;
  }
  return {
    projectName: identity.projectName,
    displayName: identity.displayName,
    supportEmail: identity.supportEmail,
    paymentProvider: infra.paymentProvider,
    aiProvider: infra.aiProvider,
    emailProvider: infra.emailProvider,
    orgsEnabled: infra.orgsEnabled,
    voiceEnabled: infra.voiceEnabled,
    voiceProvider: infra.voiceProvider,
    apiKeys
  };
}

// src/generator.ts
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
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
function writeEnvFiles(projectDir, answers) {
  const written = [];
  const envPath = join(projectDir, ".env.local");
  writeFileSync(envPath, generateEnvContent(answers), "utf-8");
  written.push(".env.local");
  const examplePath = join(projectDir, ".env.local.example");
  writeFileSync(examplePath, generateEnvExampleContent(answers), "utf-8");
  written.push(".env.local.example");
  if (!answers.orgsEnabled) {
    const patchDir = join(projectDir, "lib", "config");
    mkdirSync(patchDir, { recursive: true });
    const patchPath = join(patchDir, "app.ts.patch");
    writeFileSync(patchPath, generateOrgsPatch(), "utf-8");
    written.push("lib/config/app.ts.patch");
  }
  return written;
}

// src/installer.ts
import * as p2 from "@clack/prompts";
import { execSync } from "child_process";
function runNpmInstall(projectDir) {
  const s = p2.spinner();
  s.start(INSTALLING_DEPS);
  try {
    execSync("npm install", {
      cwd: projectDir,
      stdio: "pipe",
      timeout: 3e5
      // 5 minutes
    });
    s.stop(INSTALL_SUCCESS);
    return true;
  } catch {
    s.stop(INSTALL_FAIL);
    return false;
  }
}
async function runDbPush(projectDir) {
  const shouldPush = await p2.confirm({
    message: DB_PUSH_PROMPT,
    initialValue: true
  });
  if (p2.isCancel(shouldPush) || !shouldPush) {
    return false;
  }
  const installSpinner = p2.spinner();
  installSpinner.start(SUPABASE_CLI_INSTALLING);
  try {
    execSync("npm install --save-dev supabase@latest", {
      cwd: projectDir,
      stdio: "pipe",
      timeout: 12e4
      // 2 minutes
    });
    installSpinner.stop(SUPABASE_CLI_INSTALLED);
  } catch {
    installSpinner.stop(SUPABASE_CLI_FAIL);
    return false;
  }
  const s = p2.spinner();
  s.start(DB_PUSHING);
  try {
    execSync("npx supabase db push", {
      cwd: projectDir,
      stdio: "pipe",
      timeout: 18e4
      // 3 minutes
    });
    s.stop(DB_PUSH_SUCCESS);
    return true;
  } catch {
    s.stop(DB_PUSH_FAIL);
    return false;
  }
}
async function runPostSetup(projectDir, answers, options) {
  if (!options.skipInstall) {
    runNpmInstall(projectDir);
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

// src/index.ts
var program = new Command();
program.name("setup-wizard").description(
  "Interactive setup wizard \u2014 get your MVP up & running in minutes."
).version(VERSION, "-v, --version").argument("[project-name]", "Project directory name").option("--skip-install", "Skip npm install step").option("--skip-db", "Skip Supabase schema push").option("--skip-validation", "Skip API key validation").option("--yes", "Accept all defaults (non-interactive mode for CI)").action(
  async (projectNameArg, options) => {
    p3.intro(INTRO_BANNER);
    const answers = await runPrompts(projectNameArg, options.yes);
    const projectDir = resolve(process.cwd());
    const filesWritten = writeEnvFiles(projectDir, answers);
    for (const file of filesWritten) {
      p3.log.success(`Created ${file}`);
    }
    await runPostSetup(projectDir, answers, {
      skipInstall: options.skipInstall ?? false,
      skipDb: options.skipDb ?? false
    });
    p3.outro(OUTRO_SUCCESS);
  }
);
program.parse();

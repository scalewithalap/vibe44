/**
 * =============================================================================
 * INTERACTIVE PROMPTS
 * =============================================================================
 *
 * Three-group interactive wizard using @clack/prompts.
 * Exports `runPrompts()` — returns a typed `SetupAnswers` object.
 *
 * =============================================================================
 */

import * as p from "@clack/prompts";
import {
  PROJECT_NAME_MSG,
  PROJECT_NAME_PLACEHOLDER,
  PROJECT_NAME_VALIDATION_ERROR,
  DISPLAY_NAME_MSG,
  DISPLAY_NAME_HINT,
  SUPPORT_EMAIL_MSG,
  SUPPORT_EMAIL_VALIDATION_ERROR,
  PAYMENT_PROVIDER_MSG,
  PAYMENT_PROVIDERS,
  AI_PROVIDER_MSG,
  AI_PROVIDERS,
  EMAIL_PROVIDER_MSG,
  EMAIL_PROVIDERS,
  ORGS_MSG,
  ORGS_DISABLED_NOTE,
  VOICE_MSG,
  VOICE_PROVIDER_MSG,
  VOICE_PROVIDERS,
  VOICE_ENABLED_NOTE,
  API_KEY_SKIP_HINT,
  apiKeyLabel,
} from "./messages.js";

// =============================================================================
// TYPES
// =============================================================================

export type PaymentProvider =
  | "stripe"
  | "polar"
  | "lemon-squeezy"
  | "dodo"
  | "creem";
export type AiProvider = "gemini" | "openai" | "anthropic" | "deepseek";
export type EmailProvider = "resend" | "postmark" | "sendgrid" | "brevo";
export type VoiceProvider = "elevenlabs" | "murf";

export interface SetupAnswers {
  projectName: string;
  displayName: string;
  supportEmail: string;
  paymentProvider: PaymentProvider;
  aiProvider: AiProvider;
  emailProvider: EmailProvider;
  orgsEnabled: boolean;
  voiceEnabled: boolean;
  voiceProvider: VoiceProvider;
  apiKeys: Record<string, string>;
}

// =============================================================================
// DEFAULTS
// =============================================================================

const DEFAULTS: SetupAnswers = {
  projectName: "my-saas",
  displayName: "My SaaS",
  supportEmail: "support@example.com",
  paymentProvider: "stripe",
  aiProvider: "gemini",
  emailProvider: "resend",
  orgsEnabled: true,
  voiceEnabled: false,
  voiceProvider: "elevenlabs",
  apiKeys: {},
};

// =============================================================================
// VALIDATION HELPERS
// =============================================================================

const PROJECT_NAME_RE = /^[a-z0-9][a-z0-9-]*$/;

function validateProjectName(value: string | undefined): string | undefined {
  if (!value) return PROJECT_NAME_VALIDATION_ERROR;
  if (value.length > 50) return PROJECT_NAME_VALIDATION_ERROR;
  if (!PROJECT_NAME_RE.test(value)) return PROJECT_NAME_VALIDATION_ERROR;
  return undefined;
}

function validateEmail(value: string | undefined): string | undefined {
  if (!value) return SUPPORT_EMAIL_VALIDATION_ERROR;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    return SUPPORT_EMAIL_VALIDATION_ERROR;
  return undefined;
}

function toDisplayName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// =============================================================================
// API KEY RESOLUTION
// =============================================================================

interface ApiKeyField {
  key: string;
  label: string;
}

function getRequiredApiKeys(
  payment: PaymentProvider,
  ai: AiProvider,
  email: EmailProvider,
  voice: boolean,
  voiceProvider: VoiceProvider,
): ApiKeyField[] {
  const fields: ApiKeyField[] = [];

  // Always: Supabase
  fields.push(
    {
      key: "NEXT_PUBLIC_SUPABASE_URL",
      label: apiKeyLabel("NEXT_PUBLIC_SUPABASE_URL"),
    },
    {
      key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      label: apiKeyLabel("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    },
    { key: "SUPABASE_SECRET_KEY", label: apiKeyLabel("SUPABASE_SECRET_KEY") },
  );

  // Conditional: Payment
  switch (payment) {
    case "stripe":
      fields.push(
        { key: "STRIPE_SECRET_KEY", label: apiKeyLabel("STRIPE_SECRET_KEY") },
        {
          key: "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
          label: apiKeyLabel("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"),
        },
      );
      break;
    case "polar":
      fields.push({
        key: "POLAR_ACCESS_TOKEN",
        label: apiKeyLabel("POLAR_ACCESS_TOKEN"),
      });
      break;
    case "lemon-squeezy":
      fields.push(
        {
          key: "LEMONSQUEEZY_API_KEY",
          label: apiKeyLabel("LEMONSQUEEZY_API_KEY"),
        },
        {
          key: "LEMONSQUEEZY_STORE_ID",
          label: apiKeyLabel("LEMONSQUEEZY_STORE_ID"),
        },
      );
      break;
    case "dodo":
      fields.push({ key: "DODO_API_KEY", label: apiKeyLabel("DODO_API_KEY") });
      break;
    case "creem":
      fields.push({
        key: "CREEM_API_KEY",
        label: apiKeyLabel("CREEM_API_KEY"),
      });
      break;
  }

  // Conditional: AI
  switch (ai) {
    case "gemini":
      fields.push({
        key: "GEMINI_API_KEY",
        label: apiKeyLabel("GEMINI_API_KEY"),
      });
      break;
    case "openai":
      fields.push({
        key: "OPENAI_API_KEY",
        label: apiKeyLabel("OPENAI_API_KEY"),
      });
      break;
    case "anthropic":
      fields.push({
        key: "ANTHROPIC_API_KEY",
        label: apiKeyLabel("ANTHROPIC_API_KEY"),
      });
      break;
    case "deepseek":
      fields.push({
        key: "DEEPSEEK_API_KEY",
        label: apiKeyLabel("DEEPSEEK_API_KEY"),
      });
      break;
  }

  // Conditional: Email
  switch (email) {
    case "resend":
      fields.push({
        key: "RESEND_API_KEY",
        label: apiKeyLabel("RESEND_API_KEY"),
      });
      break;
    case "postmark":
      fields.push({
        key: "POSTMARK_API_KEY",
        label: apiKeyLabel("POSTMARK_API_KEY"),
      });
      break;
    case "sendgrid":
      fields.push({
        key: "SENDGRID_API_KEY",
        label: apiKeyLabel("SENDGRID_API_KEY"),
      });
      break;
    case "brevo":
      fields.push({
        key: "BREVO_API_KEY",
        label: apiKeyLabel("BREVO_API_KEY"),
      });
      break;
  }

  // Conditional: Voice
  if (voice) {
    if (voiceProvider === "elevenlabs") {
      fields.push({
        key: "ELEVENLABS_API_KEY",
        label: apiKeyLabel("ELEVENLABS_API_KEY"),
      });
    } else if (voiceProvider === "murf") {
      fields.push({
        key: "MURF_API_KEY",
        label: apiKeyLabel("MURF_API_KEY"),
      });
    }
  }

  // Always: Upstash
  fields.push(
    {
      key: "UPSTASH_REDIS_REST_URL",
      label: apiKeyLabel("UPSTASH_REDIS_REST_URL"),
    },
    {
      key: "UPSTASH_REDIS_REST_TOKEN",
      label: apiKeyLabel("UPSTASH_REDIS_REST_TOKEN"),
    },
  );

  return fields;
}

// =============================================================================
// MAIN PROMPT RUNNER
// =============================================================================

/**
 * Run the full interactive prompt sequence.
 * If `useDefaults` is true, skips all prompts and returns defaults.
 */
export async function runPrompts(
  projectNameArg?: string,
  useDefaults = false,
): Promise<SetupAnswers> {
  if (useDefaults) {
    return {
      ...DEFAULTS,
      projectName: projectNameArg ?? DEFAULTS.projectName,
      displayName: toDisplayName(projectNameArg ?? DEFAULTS.projectName),
      voiceProvider: "elevenlabs",
    };
  }

  // ─── GROUP 1: PROJECT IDENTITY ────────────────────────────────────────
  const identity = await p.group(
    {
      projectName: () =>
        p.text({
          message: PROJECT_NAME_MSG,
          placeholder: PROJECT_NAME_PLACEHOLDER,
          defaultValue: projectNameArg ?? PROJECT_NAME_PLACEHOLDER,
          validate: validateProjectName,
        }),
      displayName: ({ results }: { results: { projectName?: string } }) =>
        p.text({
          message: DISPLAY_NAME_MSG,
          defaultValue: toDisplayName(
            (results.projectName as string) ?? PROJECT_NAME_PLACEHOLDER,
          ),
          placeholder: DISPLAY_NAME_HINT,
        }),
      supportEmail: () =>
        p.text({
          message: SUPPORT_EMAIL_MSG,
          placeholder: "you@example.com",
          validate: validateEmail,
        }),
    },
    {
      onCancel: () => {
        p.cancel("Setup cancelled.");
        process.exit(0);
      },
    },
  );

  // ─── GROUP 2: INFRASTRUCTURE ──────────────────────────────────────────

  const infra = await p.group(
    {
      paymentProvider: () =>
        p.select({
          message: PAYMENT_PROVIDER_MSG,
          options: [...PAYMENT_PROVIDERS],
          initialValue: "stripe" as PaymentProvider,
        }),
      aiProvider: () =>
        p.select({
          message: AI_PROVIDER_MSG,
          options: [...AI_PROVIDERS],
          initialValue: "gemini" as AiProvider,
        }),
      emailProvider: () =>
        p.select({
          message: EMAIL_PROVIDER_MSG,
          options: [...EMAIL_PROVIDERS],
          initialValue: "resend" as EmailProvider,
        }),
      orgsEnabled: () =>
        p.confirm({
          message: ORGS_MSG,
          initialValue: true,
        }),
      voiceEnabled: () =>
        p.confirm({
          message: VOICE_MSG,
          initialValue: false,
        }),
      voiceProvider: ({ results }) =>
        results.voiceEnabled
          ? p.select({
              message: VOICE_PROVIDER_MSG,
              options: [...VOICE_PROVIDERS],
              initialValue: "elevenlabs" as VoiceProvider,
            })
          : Promise.resolve("elevenlabs" as VoiceProvider),
    },
    {
      onCancel: () => {
        p.cancel("Setup cancelled.");
        process.exit(0);
      },
    },
  );

  // Show contextual notes
  if (!infra.orgsEnabled) {
    p.log.info(ORGS_DISABLED_NOTE);
  }
  if (infra.voiceEnabled) {
    p.log.info(VOICE_ENABLED_NOTE);
  }

  // ─── GROUP 3: API KEYS ────────────────────────────────────────────────

  const requiredKeys = getRequiredApiKeys(
    infra.paymentProvider as PaymentProvider,
    infra.aiProvider as AiProvider,
    infra.emailProvider as EmailProvider,
    infra.voiceEnabled as boolean,
    infra.voiceProvider as VoiceProvider,
  );

  p.log.info(`Enter your API keys. ${API_KEY_SKIP_HINT}`);

  const apiKeys: Record<string, string> = {};

  for (const field of requiredKeys) {
    const value = await p.password({
      message: field.label,
      mask: "*",
    });

    if (p.isCancel(value)) {
      p.cancel("Setup cancelled.");
      process.exit(0);
    }

    // Accept empty string — never block on missing keys
    apiKeys[field.key] = value as string;
  }

  return {
    projectName: identity.projectName as string,
    displayName: identity.displayName as string,
    supportEmail: identity.supportEmail as string,
    paymentProvider: infra.paymentProvider as PaymentProvider,
    aiProvider: infra.aiProvider as AiProvider,
    emailProvider: infra.emailProvider as EmailProvider,
    orgsEnabled: infra.orgsEnabled as boolean,
    voiceEnabled: infra.voiceEnabled as boolean,
    voiceProvider: infra.voiceProvider as VoiceProvider,
    apiKeys,
  };
}

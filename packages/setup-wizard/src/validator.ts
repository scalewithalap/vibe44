/**
 * =============================================================================
 * API KEY FORMAT VALIDATOR
 * =============================================================================
 *
 * Validates API keys by format/prefix — no network calls.
 * Each provider has a registered format check (prefix, length, pattern).
 * Empty/skipped keys are accepted as valid (user chose to skip).
 *
 * =============================================================================
 */

// =============================================================================
// TYPES
// =============================================================================

export interface ValidationResult {
  key: string;
  valid: boolean;
  message?: string;
}

// =============================================================================
// FORMAT VALIDATORS
// =============================================================================

const URL_RE = /^https?:\/\/.+/;

const FORMAT_VALIDATORS: Record<string, (value: string) => ValidationResult> = {
  // ─── Supabase ──────────────────────────────────────────────────────────
  NEXT_PUBLIC_SUPABASE_URL: (value) => {
    const valid = URL_RE.test(value) && value.includes("supabase");
    return {
      key: "NEXT_PUBLIC_SUPABASE_URL",
      valid,
      message: valid
        ? undefined
        : "Must be a valid Supabase URL (https://your-project.supabase.co)",
    };
  },
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: (value) => {
    const valid =
      value.startsWith("sb_publishable_") || value.startsWith("eyJ");
    return {
      key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      valid,
      message: valid
        ? undefined
        : "Must start with sb_publishable_ or be a valid JWT",
    };
  },
  SUPABASE_SECRET_KEY: (value) => {
    const valid = value.startsWith("sb_secret_") || value.startsWith("eyJ");
    return {
      key: "SUPABASE_SECRET_KEY",
      valid,
      message: valid
        ? undefined
        : "Must start with sb_secret_ or be a valid JWT",
    };
  },

  // ─── Stripe ────────────────────────────────────────────────────────────
  STRIPE_SECRET_KEY: (value) => {
    const valid = /^(sk_test_|sk_live_|rk_test_|rk_live_)/.test(value);
    return {
      key: "STRIPE_SECRET_KEY",
      valid,
      message: valid ? undefined : "Must start with sk_test_ or sk_live_",
    };
  },
  STRIPE_PUBLISHABLE_KEY: (value) => {
    const valid = /^pk_(test|live)_/.test(value);
    return {
      key: "STRIPE_PUBLISHABLE_KEY",
      valid,
      message: valid ? undefined : "Must start with pk_test_ or pk_live_",
    };
  },

  // ─── Polar ─────────────────────────────────────────────────────────────
  POLAR_API_KEY: (value) => {
    const valid = value.length >= 20;
    return {
      key: "POLAR_API_KEY",
      valid,
      message: valid ? undefined : "Token appears too short (min 20 chars)",
    };
  },

  // ─── Lemon Squeezy ────────────────────────────────────────────────────
  LEMONSQUEEZY_API_KEY: (value) => {
    const valid = value.length >= 20;
    return {
      key: "LEMONSQUEEZY_API_KEY",
      valid,
      message: valid ? undefined : "API key appears too short (min 20 chars)",
    };
  },
  LEMONSQUEEZY_STORE_ID: (value) => {
    const valid = /^\d+$/.test(value);
    return {
      key: "LEMONSQUEEZY_STORE_ID",
      valid,
      message: valid ? undefined : "Store ID must be numeric",
    };
  },

  // ─── Dodo ──────────────────────────────────────────────────────────────
  DODO_API_KEY: (value) => {
    const valid = value.length >= 10;
    return {
      key: "DODO_API_KEY",
      valid,
      message: valid ? undefined : "API key appears too short",
    };
  },

  // ─── Creem ─────────────────────────────────────────────────────────────
  CREEM_API_KEY: (value) => {
    const valid = value.length >= 10;
    return {
      key: "CREEM_API_KEY",
      valid,
      message: valid ? undefined : "API key appears too short",
    };
  },

  // ─── AI: Gemini ────────────────────────────────────────────────────────
  GEMINI_API_KEY: (value) => {
    const valid = value.startsWith("AIza") || value.length >= 20;
    return {
      key: "GEMINI_API_KEY",
      valid,
      message: valid ? undefined : "Gemini API keys typically start with AIza",
    };
  },

  // ─── AI: OpenAI ────────────────────────────────────────────────────────
  OPENAI_API_KEY: (value) => {
    const valid = value.startsWith("sk-");
    return {
      key: "OPENAI_API_KEY",
      valid,
      message: valid ? undefined : "Must start with sk-",
    };
  },

  // ─── AI: Anthropic ─────────────────────────────────────────────────────
  ANTHROPIC_API_KEY: (value) => {
    const valid = value.startsWith("sk-ant-");
    return {
      key: "ANTHROPIC_API_KEY",
      valid,
      message: valid ? undefined : "Must start with sk-ant-",
    };
  },

  // ─── AI: DeepSeek ──────────────────────────────────────────────────────
  DEEPSEEK_API_KEY: (value) => {
    const valid = value.startsWith("sk-") || value.length >= 20;
    return {
      key: "DEEPSEEK_API_KEY",
      valid,
      message: valid ? undefined : "Must start with sk-",
    };
  },

  // ─── Email: Resend ─────────────────────────────────────────────────────
  RESEND_API_KEY: (value) => {
    const valid = value.startsWith("re_");
    return {
      key: "RESEND_API_KEY",
      valid,
      message: valid ? undefined : "Must start with re_",
    };
  },

  // ─── Email: Postmark ───────────────────────────────────────────────────
  POSTMARK_API_KEY: (value) => {
    const valid = value.length >= 20 && /^[a-f0-9-]+$/i.test(value);
    return {
      key: "POSTMARK_API_KEY",
      valid,
      message: valid
        ? undefined
        : "Must be a valid Postmark server token (UUID format)",
    };
  },

  // ─── Email: SendGrid ───────────────────────────────────────────────────
  SENDGRID_API_KEY: (value) => {
    const valid = value.startsWith("SG.");
    return {
      key: "SENDGRID_API_KEY",
      valid,
      message: valid ? undefined : "Must start with SG.",
    };
  },

  // ─── Email: Brevo ──────────────────────────────────────────────────────
  BREVO_API_KEY: (value) => {
    const valid = value.startsWith("xkeysib-");
    return {
      key: "BREVO_API_KEY",
      valid,
      message: valid ? undefined : "Must start with xkeysib-",
    };
  },

  // ─── Voice: ElevenLabs ─────────────────────────────────────────────────
  ELEVENLABS_API_KEY: (value) => {
    const valid = value.length >= 20;
    return {
      key: "ELEVENLABS_API_KEY",
      valid,
      message: valid ? undefined : "API key appears too short",
    };
  },

  // ─── Voice: Murf AI ────────────────────────────────────────────────────
  MURFAI_API_KEY: (value) => {
    const valid = value.length >= 10;
    return {
      key: "MURFAI_API_KEY",
      valid,
      message: valid ? undefined : "API key appears too short",
    };
  },

  // ─── Upstash ───────────────────────────────────────────────────────────
  UPSTASH_REDIS_REST_URL: (value) => {
    const valid = URL_RE.test(value) && value.includes("upstash");
    return {
      key: "UPSTASH_REDIS_REST_URL",
      valid,
      message: valid ? undefined : "Must be a valid Upstash Redis URL",
    };
  },
  UPSTASH_REDIS_REST_TOKEN: (value) => {
    const valid = value.length >= 20;
    return {
      key: "UPSTASH_REDIS_REST_TOKEN",
      valid,
      message: valid ? undefined : "Token appears too short",
    };
  },

  // ─── QStash ─────────────────────────────────────────────────────────────
  QSTASH_TOKEN: (value) => {
    const valid = value.length >= 20;
    return {
      key: "QSTASH_TOKEN",
      valid,
      message: valid ? undefined : "Token appears too short",
    };
  },
  QSTASH_CURRENT_SIGNING_KEY: (value) => {
    const valid = value.length >= 20;
    return {
      key: "QSTASH_CURRENT_SIGNING_KEY",
      valid,
      message: valid ? undefined : "Signing key appears too short",
    };
  },
  QSTASH_NEXT_SIGNING_KEY: (value) => {
    const valid = value.length >= 20;
    return {
      key: "QSTASH_NEXT_SIGNING_KEY",
      valid,
      message: valid ? undefined : "Signing key appears too short",
    };
  },

  // ─── Trigger.dev ────────────────────────────────────────────────────────
  TRIGGER_SECRET_KEY: (value) => {
    const valid = value.startsWith("tr_dev_") || value.startsWith("tr_prod_") || value.startsWith("tr_");
    return {
      key: "TRIGGER_SECRET_KEY",
      valid,
      message: valid ? undefined : "Must start with tr_dev_ or tr_prod_",
    };
  },
  TRIGGER_PROJECT_ID: (value) => {
    const valid = value.startsWith("proj_") || value.length >= 10;
    return {
      key: "TRIGGER_PROJECT_ID",
      valid,
      message: valid ? undefined : "Must start with proj_ or be at least 10 chars",
    };
  },
};

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Validate a single API key by its format.
 * Empty values are accepted (user chose to skip).
 */
export function validateApiKey(key: string, value: string): ValidationResult {
  if (!value || value.trim() === "") {
    return { key, valid: true, message: "Skipped (empty)" };
  }

  const validator = FORMAT_VALIDATORS[key];
  if (!validator) {
    return { key, valid: true }; // No validator registered — accept
  }

  return validator(value);
}

/**
 * Validate all collected API keys. Returns results for each key.
 */
export function validateApiKeys(
  apiKeys: Record<string, string>,
): ValidationResult[] {
  const results: ValidationResult[] = [];

  for (const [key, value] of Object.entries(apiKeys)) {
    results.push(validateApiKey(key, value));
  }

  return results;
}

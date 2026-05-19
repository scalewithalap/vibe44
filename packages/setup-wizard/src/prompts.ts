/**
 * =============================================================================
 * INTERACTIVE PROMPTS
 * =============================================================================
 *
 * Three-group interactive wizard using @clack/prompts.
 * Exports `runPrompts()` — returns a typed `SetupAnswers` object.
 *
 * Changes from v1:
 *  - Types imported from ./types.ts (single source of truth)
 *  - CancelError thrown instead of process.exit() (testable, composable)
 *  - Step progress counter: [1/4] Project Identity
 *  - API key counter: (3/8) STRIPE_SECRET_KEY
 *  - Checkpoint support for --resume
 *  - Validation integration via --skip-validation flag
 *
 * =============================================================================
 */

import * as p from "@clack/prompts";
import type {
  SetupAnswers,
  PaymentProvider,
  AiProvider,
  EmailProvider,
  VoiceProvider,
  AnalyticsProvider,
  BackgroundJobsProvider,
} from "./types.js";
import { CancelError } from "./errors.js";
import { validateApiKeys } from "./validator.js";
import {
  PROJECT_NAME_MSG,
  PROJECT_NAME_PLACEHOLDER,
  PROJECT_NAME_VALIDATION_ERROR,
  DISPLAY_NAME_MSG,
  DISPLAY_NAME_HINT,
  PAYMENT_PROVIDER_MSG,
  PAYMENT_PROVIDERS,
  AI_PROVIDER_MSG,
  AI_PROVIDERS,
  EMAIL_PROVIDER_MSG,
  EMAIL_PROVIDERS,
  ANALYTICS_PROVIDER_MSG,
  ANALYTICS_PROVIDERS,
  ORGS_MSG,
  ORGS_DISABLED_NOTE,
  VOICE_MSG,
  VOICE_PROVIDER_MSG,
  VOICE_PROVIDERS,
  VOICE_ENABLED_NOTE,
  BACKGROUND_JOBS_PROVIDER_MSG,
  BACKGROUND_JOBS_PROVIDERS,
  API_KEY_SKIP_HINT,
  VALIDATION_PASS,
  VALIDATION_WARN,
  apiKeyLabel,
  apiKeyOptionalLabel,
  stepHeader,
  keyProgress,
} from "./messages.js";
import { saveCheckpoint } from "./state.js";
import { resolve } from "node:path";

// Re-export types for backward compatibility
export type {
  SetupAnswers,
  PaymentProvider,
  AiProvider,
  EmailProvider,
  VoiceProvider,
  AnalyticsProvider,
  BackgroundJobsProvider,
};

// =============================================================================
// DEFAULTS
// =============================================================================

const DEFAULTS: SetupAnswers = {
  projectName: "my-saas",
  displayName: "My SaaS",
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
  apiKeys: {},
};

// =============================================================================
// PROMPT OPTIONS
// =============================================================================

export interface PromptOptions {
  useDefaults?: boolean;
  skipValidation?: boolean;
  /** Partial answers from a resumed checkpoint (groups 1+2 only) */
  resumeFrom?: Partial<SetupAnswers>;
  /** Number of completed groups from checkpoint (0, 1, or 2) */
  resumeGroups?: number;
  /** Project root used for checkpoint scoping */
  projectDir?: string;
}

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

function toDisplayName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// =============================================================================
// CANCEL HANDLER
// =============================================================================

function onCancel(): never {
  throw new CancelError();
}

// =============================================================================
// API KEY RESOLUTION
// =============================================================================

interface ApiKeyField {
  key: string;
  label: string;
  /** If true, use p.text() instead of p.password() so the user can see the value */
  visible?: boolean;
}

function getRequiredApiKeys(
  payment: PaymentProvider,
  ai: AiProvider,
  email: EmailProvider,
  voice: boolean,
  voiceProvider: VoiceProvider,
  analytics: AnalyticsProvider,
  backgroundJobs: BackgroundJobsProvider,
  sentry: boolean,
): ApiKeyField[] {
  const fields: ApiKeyField[] = [];

  // Always: Supabase
  fields.push(
    {
      key: "NEXT_PUBLIC_SUPABASE_URL",
      label: apiKeyLabel("NEXT_PUBLIC_SUPABASE_URL"),
      visible: true,
    },
    {
      key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      label: apiKeyLabel("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    },
    { key: "SUPABASE_SECRET_KEY", label: apiKeyLabel("SUPABASE_SECRET_KEY") },
  );

  // Always: Database
  fields.push({
    key: "DATABASE_URL",
    label: apiKeyLabel("DATABASE_URL"),
    visible: true,
  });

  // Conditional: Payment
  switch (payment) {
    case "stripe":
      fields.push(
        { key: "STRIPE_SECRET_KEY", label: apiKeyLabel("STRIPE_SECRET_KEY") },
        {
          key: "STRIPE_PUBLISHABLE_KEY",
          label: apiKeyLabel("STRIPE_PUBLISHABLE_KEY"),
        },
      );
      break;
    case "polar":
      fields.push({
        key: "POLAR_API_KEY",
        label: apiKeyLabel("POLAR_API_KEY"),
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

  // Conditional: Voice
  if (voice) {
    if (voiceProvider === "elevenlabs") {
      fields.push({
        key: "ELEVENLABS_API_KEY",
        label: apiKeyLabel("ELEVENLABS_API_KEY"),
      });
    } else if (voiceProvider === "murf") {
      fields.push({
        key: "MURFAI_API_KEY",
        label: apiKeyLabel("MURFAI_API_KEY"),
      });
    }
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

  // Conditional: Analytics
  switch (analytics) {
    case "mixpanel":
      fields.push({
        key: "NEXT_PUBLIC_MIXPANEL_TOKEN",
        label: apiKeyLabel("NEXT_PUBLIC_MIXPANEL_TOKEN"),
      });
      break;
    case "google":
      fields.push({
        key: "NEXT_PUBLIC_GA_MEASUREMENT_ID",
        label: apiKeyLabel("NEXT_PUBLIC_GA_MEASUREMENT_ID"),
      });
      break;
    case "datafast":
      fields.push(
        {
          key: "NEXT_PUBLIC_DATAFAST_WEBSITE_ID",
          label: apiKeyLabel("NEXT_PUBLIC_DATAFAST_WEBSITE_ID"),
        },
        {
          key: "NEXT_PUBLIC_DATAFAST_DOMAIN",
          label: apiKeyLabel("NEXT_PUBLIC_DATAFAST_DOMAIN"),
        },
      );
      break;
    case "posthog":
      fields.push(
        {
          key: "NEXT_PUBLIC_POSTHOG_KEY",
          label: apiKeyLabel("NEXT_PUBLIC_POSTHOG_KEY"),
        },
        {
          key: "NEXT_PUBLIC_POSTHOG_HOST",
          label: apiKeyLabel("NEXT_PUBLIC_POSTHOG_HOST"),
        },
      );
      break;
    case "plausible":
      fields.push({
        key: "NEXT_PUBLIC_PLAUSIBLE_DOMAIN",
        label: apiKeyLabel("NEXT_PUBLIC_PLAUSIBLE_DOMAIN"),
      });
      break;
    case "pirsch":
      fields.push({
        key: "NEXT_PUBLIC_PIRSCH_CODE",
        label: apiKeyLabel("NEXT_PUBLIC_PIRSCH_CODE"),
      });
      break;
    case "umami":
      fields.push(
        {
          key: "NEXT_PUBLIC_UMAMI_WEBSITE_ID",
          label: apiKeyLabel("NEXT_PUBLIC_UMAMI_WEBSITE_ID"),
        },
        {
          key: "NEXT_PUBLIC_UMAMI_HOST",
          label: apiKeyLabel("NEXT_PUBLIC_UMAMI_HOST"),
        },
      );
      break;
    case "vemetric":
      fields.push({
        key: "NEXT_PUBLIC_VEMETRIC_TOKEN",
        label: apiKeyLabel("NEXT_PUBLIC_VEMETRIC_TOKEN"),
      });
      break;
    case "vercel":
      // No env vars needed for Vercel
      break;
  }

  // Conditional: Background Jobs Provider
  if (backgroundJobs === "qstash") {
    fields.push(
      { key: "QSTASH_TOKEN", label: apiKeyLabel("QSTASH_TOKEN") },
      {
        key: "QSTASH_CURRENT_SIGNING_KEY",
        label: apiKeyLabel("QSTASH_CURRENT_SIGNING_KEY"),
      },
      {
        key: "QSTASH_NEXT_SIGNING_KEY",
        label: apiKeyLabel("QSTASH_NEXT_SIGNING_KEY"),
      },
    );
  } else if (backgroundJobs === "trigger") {
    fields.push(
      { key: "TRIGGER_SECRET_KEY", label: apiKeyLabel("TRIGGER_SECRET_KEY") },
      {
        key: "TRIGGER_PROJECT_ID",
        label: apiKeyLabel("TRIGGER_PROJECT_ID"),
        visible: true,
      },
    );
  }

  // Optional: Upstash Redis (for rate limiting — independent of BG jobs choice)
  fields.push(
    {
      key: "UPSTASH_REDIS_REST_URL",
      label: apiKeyOptionalLabel("UPSTASH_REDIS_REST_URL"),
      visible: true,
    },
    {
      key: "UPSTASH_REDIS_REST_TOKEN",
      label: apiKeyOptionalLabel("UPSTASH_REDIS_REST_TOKEN"),
    },
  );

  // Optional: Sentry
  if (sentry) {
    fields.push(
      { key: "SENTRY_DSN", label: apiKeyLabel("SENTRY_DSN"), visible: true },
      { key: "SENTRY_AUTH_TOKEN", label: apiKeyLabel("SENTRY_AUTH_TOKEN") },
      { key: "SENTRY_ORG", label: apiKeyLabel("SENTRY_ORG"), visible: true },
      {
        key: "SENTRY_PROJECT",
        label: apiKeyLabel("SENTRY_PROJECT"),
        visible: true,
      },
    );
  }

  return fields;
}

// =============================================================================
// MAIN PROMPT RUNNER
// =============================================================================

const TOTAL_STEPS = 5; // Identity, Infrastructure, Sentry, API Keys, Validation

/**
 * Run the full interactive prompt sequence.
 * Throws CancelError if the user cancels — never calls process.exit().
 */
export async function runPrompts(
  projectNameArg?: string,
  options: PromptOptions = {},
): Promise<SetupAnswers> {
  const {
    useDefaults = false,
    skipValidation = false,
    resumeFrom,
    resumeGroups = 0,
    projectDir = resolve(process.cwd()),
  } = options;

  if (useDefaults) {
    return {
      ...DEFAULTS,
      projectName: projectNameArg ?? DEFAULTS.projectName,
      displayName: toDisplayName(projectNameArg ?? DEFAULTS.projectName),
      voiceProvider: "elevenlabs",
    };
  }

  // ─── GROUP 1: PROJECT IDENTITY ────────────────────────────────────────

  let identityResult: {
    projectName: string;
    displayName: string;
    emailFrom: string;
    emailReplyTo: string;
  };

  if (resumeGroups >= 1 && resumeFrom) {
    // Restore from checkpoint
    identityResult = {
      projectName: resumeFrom.projectName ?? DEFAULTS.projectName,
      displayName: resumeFrom.displayName ?? DEFAULTS.displayName,
      emailFrom: resumeFrom.emailFrom ?? DEFAULTS.emailFrom,
      emailReplyTo: resumeFrom.emailReplyTo ?? DEFAULTS.emailReplyTo,
    };
    p.log.info(`Restored: Project "${identityResult.projectName}"`);
  } else {
    p.log.step(stepHeader(1, TOTAL_STEPS, "Project Identity"));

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
        emailFrom: () =>
          p.text({
            message: "Sender email address (EMAIL_FROM):",
            placeholder: "noreply@yourdomain.com",
            defaultValue: "",
          }),
        emailReplyTo: () =>
          p.text({
            message: "Reply-to / support email (EMAIL_REPLY_TO):",
            placeholder: "support@yourdomain.com",
            defaultValue: "",
          }),
      },
      { onCancel },
    );

    identityResult = {
      projectName: identity.projectName as string,
      displayName: identity.displayName as string,
      emailFrom: identity.emailFrom as string,
      emailReplyTo: identity.emailReplyTo as string,
    };

    // Checkpoint after Group 1
    saveCheckpoint(projectDir, 1, identityResult);
  }

  // ─── GROUP 2: INFRASTRUCTURE ──────────────────────────────────────────

  let infraResult: {
    paymentProvider: PaymentProvider;
    aiProvider: AiProvider;
    emailProvider: EmailProvider;
    analyticsProvider: AnalyticsProvider;
    orgsEnabled: boolean;
    voiceEnabled: boolean;
    voiceProvider: VoiceProvider;
    mockDataEnabled: boolean;
    digitalProductsEnabled: boolean;
    backgroundJobsProvider: BackgroundJobsProvider;
  };

  if (resumeGroups >= 2 && resumeFrom) {
    // Restore from checkpoint
    infraResult = {
      paymentProvider: resumeFrom.paymentProvider ?? DEFAULTS.paymentProvider,
      aiProvider: resumeFrom.aiProvider ?? DEFAULTS.aiProvider,
      emailProvider: resumeFrom.emailProvider ?? DEFAULTS.emailProvider,
      analyticsProvider:
        resumeFrom.analyticsProvider ?? DEFAULTS.analyticsProvider,
      orgsEnabled: resumeFrom.orgsEnabled ?? DEFAULTS.orgsEnabled,
      voiceEnabled: resumeFrom.voiceEnabled ?? DEFAULTS.voiceEnabled,
      voiceProvider: resumeFrom.voiceProvider ?? DEFAULTS.voiceProvider,
      mockDataEnabled: resumeFrom.mockDataEnabled ?? DEFAULTS.mockDataEnabled,
      digitalProductsEnabled:
        resumeFrom.digitalProductsEnabled ?? DEFAULTS.digitalProductsEnabled,
      backgroundJobsProvider:
        resumeFrom.backgroundJobsProvider ?? DEFAULTS.backgroundJobsProvider,
    };
    p.log.info(
      `Restored: ${infraResult.paymentProvider} / ${infraResult.aiProvider} / ${infraResult.emailProvider}`,
    );
  } else {
    p.log.step(stepHeader(2, TOTAL_STEPS, "Infrastructure"));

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
        mockDataEnabled: () =>
          p.confirm({
            message:
              "Enable mock data for testing/demo? (NEXT_PUBLIC_USE_MOCK_DATA)",
            initialValue: false,
          }),
        digitalProductsEnabled: () =>
          p.confirm({
            message:
              "Do you want to enable digital products? (One-time purchases). You have to setup this too in /lib/config/app.ts file.",
            initialValue: false,
          }),
        emailProvider: () =>
          p.select({
            message: EMAIL_PROVIDER_MSG,
            options: [...EMAIL_PROVIDERS],
            initialValue: "resend" as EmailProvider,
          }),
        analyticsProvider: () =>
          p.select({
            message: ANALYTICS_PROVIDER_MSG,
            options: [...ANALYTICS_PROVIDERS],
            initialValue: "mixpanel" as AnalyticsProvider,
          }),
        backgroundJobsProvider: () =>
          p.select({
            message: BACKGROUND_JOBS_PROVIDER_MSG,
            options: [...BACKGROUND_JOBS_PROVIDERS],
            initialValue: "qstash" as BackgroundJobsProvider,
          }),
      },
      { onCancel },
    );

    infraResult = {
      paymentProvider: infra.paymentProvider as PaymentProvider,
      aiProvider: infra.aiProvider as AiProvider,
      emailProvider: infra.emailProvider as EmailProvider,
      analyticsProvider: infra.analyticsProvider as AnalyticsProvider,
      orgsEnabled: infra.orgsEnabled as boolean,
      voiceEnabled: infra.voiceEnabled as boolean,
      voiceProvider: infra.voiceProvider as VoiceProvider,
      mockDataEnabled: infra.mockDataEnabled as boolean,
      digitalProductsEnabled: infra.digitalProductsEnabled as boolean,
      backgroundJobsProvider:
        infra.backgroundJobsProvider as BackgroundJobsProvider,
    };

    // Show contextual notes
    if (!infraResult.orgsEnabled) {
      p.log.info(ORGS_DISABLED_NOTE);
    }
    if (infraResult.voiceEnabled) {
      p.log.info(VOICE_ENABLED_NOTE);
    }

    // Checkpoint after Group 2
    saveCheckpoint(projectDir, 2, { ...identityResult, ...infraResult });
  }

  // ─── GROUP 3: SENTRY ──────────────────────────────────────────────────

  let sentryResult: { sentryEnabled: boolean };

  if (resumeGroups >= 3 && resumeFrom) {
    sentryResult = {
      sentryEnabled: resumeFrom.sentryEnabled ?? false,
    };
    p.log.info(`Restored: Sentry Configuration`);
  } else {
    p.log.step(stepHeader(3, TOTAL_STEPS, "Sentry Monitoring"));

    const sentryEnabled = await p.confirm({
      message: "Do you want to configure Sentry error monitoring right now?",
      initialValue: false,
    });

    if (p.isCancel(sentryEnabled)) {
      throw new CancelError();
    }

    sentryResult = {
      sentryEnabled: sentryEnabled as boolean,
    };

    // Checkpoint after Group 3
    saveCheckpoint(projectDir, 3, {
      ...identityResult,
      ...infraResult,
      ...sentryResult,
    });
  }

  // ─── GROUP 4: API KEYS ────────────────────────────────────────────────

  p.log.step(stepHeader(4, TOTAL_STEPS, "API Keys"));

  const requiredKeys = getRequiredApiKeys(
    infraResult.paymentProvider,
    infraResult.aiProvider,
    infraResult.emailProvider,
    infraResult.voiceEnabled,
    infraResult.voiceProvider,
    infraResult.analyticsProvider,
    infraResult.backgroundJobsProvider,
    sentryResult.sentryEnabled,
  );

  p.log.info(`Enter your API keys. ${API_KEY_SKIP_HINT}`);

  const apiKeys: Record<string, string> = {};
  const totalKeys = requiredKeys.length;

  for (let i = 0; i < requiredKeys.length; i++) {
    const field = requiredKeys[i];

    if (field.key === "DATABASE_URL") {
      p.log.info(
        'Where to find: Supabase Project Dashboard > Connect > ORM > Drizzle > Copy the DATABASE_URL.\nFormat: postgresql://postgres.jrlrozbqxdnchtvnkzci:[YOUR-PASSWORD]@aws-1-us-west-1.pooler.supabase.com:6543/postgres\nReplace [YOUR-PASSWORD] with your database password like: "postgresql://postgres.jrlrozbqxdnchtvnkzci:CPMF2NqNVWyFjKez@aws-1-us-west-1.pooler.supabase.com:6543/postgres"',
      );
    }

    // Use p.text() for visible (non-secret) fields so the user can see what
    // they type — prevents terminal buffer leaks from prior prompts.
    const value = field.visible
      ? await p.text({
          message: keyProgress(i + 1, totalKeys, field.label),
          placeholder: "Press Enter to skip",
          defaultValue: "",
        })
      : await p.password({
          message: keyProgress(i + 1, totalKeys, field.label),
          mask: "*",
        });

    if (p.isCancel(value)) {
      throw new CancelError();
    }

    // Accept empty string — never block on missing keys
    apiKeys[field.key] = value as string;
  }

  // ─── STEP 5: VALIDATION ───────────────────────────────────────────────

  if (!skipValidation) {
    p.log.step(stepHeader(5, TOTAL_STEPS, "Validation"));

    const results = validateApiKeys(apiKeys);
    const failures = results.filter(
      (r) => !r.valid && r.message !== "Skipped (empty)",
    );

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
    emailFrom: identityResult.emailFrom,
    emailReplyTo: identityResult.emailReplyTo,
    digitalProductsEnabled: infraResult.digitalProductsEnabled,
    paymentProvider: infraResult.paymentProvider,
    aiProvider: infraResult.aiProvider,
    emailProvider: infraResult.emailProvider,
    analyticsProvider: infraResult.analyticsProvider,
    orgsEnabled: infraResult.orgsEnabled,
    voiceEnabled: infraResult.voiceEnabled,
    voiceProvider: infraResult.voiceProvider,
    backgroundJobsProvider: infraResult.backgroundJobsProvider,
    sentryEnabled: sentryResult.sentryEnabled,
    mockDataEnabled: infraResult.mockDataEnabled,
    apiKeys,
  };
}

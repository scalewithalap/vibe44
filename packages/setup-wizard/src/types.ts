/**
 * =============================================================================
 * SHARED TYPES
 * =============================================================================
 *
 * Canonical type definitions used across all setup-wizard modules.
 * Every module imports from here — no inline type duplication.
 *
 * =============================================================================
 */

// =============================================================================
// PROVIDER TYPES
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

export type BackgroundJobsProvider = "qstash" | "trigger";

export type AnalyticsProvider =
  | "datafast"
  | "google"
  | "mixpanel"
  | "posthog"
  | "plausible"
  | "pirsch"
  | "umami"
  | "vercel"
  | "vemetric";

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

export type WizardPhase =
  | "preflight"
  | "identity"
  | "infrastructure"
  | "secrets"
  | "validate"
  | "plan"
  | "write-env"
  | "install"
  | "supabase-link"
  | "db-dry-run"
  | "db-push"
  | "verify"
  | "summary";

export type StepStatus =
  | "pending"
  | "running"
  | "success"
  | "skipped"
  | "degraded"
  | "failed";

export interface StepResult {
  phase: WizardPhase;
  status: StepStatus;
  message: string;
  elapsed?: number;
  retryable?: boolean;
  remediation?: string;
  error?: string;
}

export interface SideEffect {
  type: "file" | "backup" | "command";
  phase: WizardPhase;
  path?: string;
  command?: string;
  rollbackPath?: string;
  createdAt: string;
}

// =============================================================================
// WIZARD ANSWERS
// =============================================================================

export interface SetupAnswers {
  projectName: string;
  displayName: string;
  digitalProductsEnabled: boolean;
  paymentProvider: PaymentProvider;
  aiProvider: AiProvider;
  emailProvider: EmailProvider;
  orgsEnabled: boolean;
  voiceEnabled: boolean;
  voiceProvider: VoiceProvider;
  analyticsProvider: AnalyticsProvider;
  backgroundJobsProvider: BackgroundJobsProvider;
  sentryEnabled: boolean;
  mockDataEnabled: boolean;
  apiKeys: Record<string, string>;
}

// =============================================================================
// FILE WRITE OPTIONS
// =============================================================================

export interface WriteEnvOptions {
  dryRun?: boolean;
  overwrite?: boolean;
}

// =============================================================================
// POST-SETUP OPTIONS
// =============================================================================

export interface PostSetupOptions {
  skipInstall: boolean;
  skipDb: boolean;
  packageManager?: PackageManager;
  assumeYes?: boolean;
  renderSummary?: boolean;
  debug?: boolean;
}

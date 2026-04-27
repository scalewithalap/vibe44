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

// =============================================================================
// WIZARD ANSWERS
// =============================================================================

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
}

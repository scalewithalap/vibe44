/**
 * =============================================================================
 * PRESET CONFIGURATIONS
 * =============================================================================
 *
 * Pre-baked provider combinations for common use cases.
 * Users can skip the interactive flow with `--preset <name>`.
 *
 * =============================================================================
 */

import type {
  SetupAnswers,
  PaymentProvider,
  AiProvider,
  EmailProvider,
  VoiceProvider,
} from "./types.js";

// =============================================================================
// PRESET DEFINITION
// =============================================================================

export interface PresetConfig {
  /** Machine-readable identifier */
  id: string;
  /** Display name shown in --help and selection */
  label: string;
  /** One-line description */
  description: string;
  /** Provider selections */
  paymentProvider: PaymentProvider;
  aiProvider: AiProvider;
  emailProvider: EmailProvider;
  orgsEnabled: boolean;
  voiceEnabled: boolean;
  voiceProvider: VoiceProvider;
}

// =============================================================================
// PRESET REGISTRY
// =============================================================================

export const PRESETS: Record<string, PresetConfig> = {
  minimal: {
    id: "minimal",
    label: "Minimal",
    description: "Bare-bones setup — Stripe + Gemini + Resend, no orgs, no voice",
    paymentProvider: "stripe",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: false,
    voiceEnabled: false,
    voiceProvider: "elevenlabs",
  },
  indie: {
    id: "indie",
    label: "Indie Hacker",
    description: "Solo founder stack — Stripe + Gemini + Resend, orgs enabled",
    paymentProvider: "stripe",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs",
  },
  starter: {
    id: "starter",
    label: "Starter",
    description: "Quick start — Polar (MoR) + Gemini + Resend, orgs enabled",
    paymentProvider: "polar",
    aiProvider: "gemini",
    emailProvider: "resend",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs",
  },
  eu: {
    id: "eu",
    label: "EU Founder",
    description: "EU-optimized — Polar (MoR) + Gemini + Brevo, GDPR-friendly",
    paymentProvider: "polar",
    aiProvider: "gemini",
    emailProvider: "brevo",
    orgsEnabled: true,
    voiceEnabled: false,
    voiceProvider: "elevenlabs",
  },
  agency: {
    id: "agency",
    label: "Agency",
    description: "Full-featured — Stripe + OpenAI + SendGrid, orgs + voice enabled",
    paymentProvider: "stripe",
    aiProvider: "openai",
    emailProvider: "sendgrid",
    orgsEnabled: true,
    voiceEnabled: true,
    voiceProvider: "elevenlabs",
  },
  enterprise: {
    id: "enterprise",
    label: "Enterprise",
    description: "Enterprise-grade — Stripe + Anthropic + Postmark, orgs + voice",
    paymentProvider: "stripe",
    aiProvider: "anthropic",
    emailProvider: "postmark",
    orgsEnabled: true,
    voiceEnabled: true,
    voiceProvider: "elevenlabs",
  },
};

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Get a preset by name, or null if not found.
 */
export function getPreset(name: string): PresetConfig | null {
  return PRESETS[name.toLowerCase()] ?? null;
}

/**
 * Get all available preset names.
 */
export function getPresetNames(): string[] {
  return Object.keys(PRESETS);
}

/**
 * Apply a preset to produce a full SetupAnswers object.
 * API keys will be empty — the user still enters them interactively
 * (or via --from-env).
 */
export function applyPreset(
  preset: PresetConfig,
  projectName: string,
  displayName: string,
  supportEmail: string,
): SetupAnswers {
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
    apiKeys: {},
  };
}

/**
 * Format preset list for CLI help output.
 */
export function formatPresetHelp(): string {
  return Object.values(PRESETS)
    .map((p) => `  ${p.id.padEnd(12)} ${p.description}`)
    .join("\n");
}

import { randomBytes } from "node:crypto";
import type { SetupAnswers } from "./types.js";

/**
 * Generated secrets are application secrets, not provider API keys. They are
 * written to env output, redacted from previews, and excluded from checkpoints.
 */
export const GENERATED_SECRET_KEYS = ["CSRF_SECRET", "NEXT_AUTH_SECRET"] as const;

/** Generate 256 bits of entropy encoded for `.env.local` compatibility. */
export function generateSecretValue(): string {
  return randomBytes(32).toString("base64");
}

/**
 * Fill missing app secrets while preserving caller-supplied values. The
 * generator is injectable so tests can assert deterministic output.
 */
export function ensureGeneratedSecrets(
  answers: SetupAnswers,
  generator: () => string = generateSecretValue,
): SetupAnswers {
  const apiKeys = { ...answers.apiKeys };

  for (const key of GENERATED_SECRET_KEYS) {
    if (!apiKeys[key]) {
      apiKeys[key] = generator();
    }
  }

  return { ...answers, apiKeys };
}

/** Preserve enough shape for debugging while hiding credential material. */
export function redactSecretValue(value: string): string {
  if (!value) return "";
  if (value.length < 10) return "[redacted]";
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

/** Classify environment keys that should never be printed in full by default. */
export function isSensitiveEnvKey(key: string): boolean {
  return (
    key.includes("SECRET") ||
    key.includes("TOKEN") ||
    key.includes("API_KEY") ||
    key.endsWith("_KEY") ||
    key.includes("PASSWORD")
  );
}

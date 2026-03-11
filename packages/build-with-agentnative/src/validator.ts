/**
 * =============================================================================
 * API KEY VALIDATOR (OPTIONAL)
 * =============================================================================
 *
 * Placeholder for optional API key validation.
 * Skipped when the CLI is invoked with --skip-validation.
 *
 * =============================================================================
 */

export interface ValidationResult {
  key: string;
  valid: boolean;
  message?: string;
}

/**
 * Validate API keys by making lightweight requests to each provider.
 * Currently a pass-through — returns all keys as valid.
 *
 * Future: implement actual provider health checks.
 */
export async function validateApiKeys(): Promise<ValidationResult[]> {
  // Pass-through: all keys are accepted.
  // Real validation would ping each provider's /me or /health endpoint.
  return [];
}

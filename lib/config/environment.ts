/**
 * =============================================================================
 * DEVELOPMENT MODE HELPERS
 * =============================================================================
 *
 * Environment detection, rate limiting, caching guards, and
 * email deliverability checklist.
 *
 * =============================================================================
 */

// =============================================================================
// ENVIRONMENT DETECTION
// =============================================================================

/**
 * Check if the application is running in development mode.
 * Development mode disables rate limiting, caching, and other production protections.
 *
 * @returns True if NODE_ENV=development
 *
 * @example
 * ```ts
 * if (isDevMode()) {
 *   console.log('Development mode - skipping rate limit');
 *   return;
 * }
 * ```
 */
export function isDevMode(): boolean {
  return process.env.NODE_ENV === "development";
}

/**
 * Returns the current NODE_ENV string value.
 * Use this instead of accessing `process.env.NODE_ENV` directly.
 */
export function getEnvironment(): string {
  return process.env.NODE_ENV ?? "development";
}

// =============================================================================
// ADMIN IMPERSONATION
// =============================================================================

/** Maximum duration of a Super Admin impersonation session (1 hour in seconds) */
export const IMPERSONATION_MAX_AGE_SECONDS = 3600;

// =============================================================================
// PRODUCTION GUARDS
// =============================================================================

/**
 * Check if rate limiting should be enforced.
 * Disabled in dev mode OR when Upstash credentials are missing.
 */
export function shouldEnforceRateLimit(): boolean {
  if (isDevMode()) return false;
  return !!(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

/**
 * Check if caching should be enabled.
 * Disabled in dev mode.
 */
export function shouldEnableCache(): boolean {
  return !isDevMode();
}

// =============================================================================
// SPAM PREVENTION CHECKLIST
// =============================================================================

/**
 * Email deliverability checklist for production.
 *
 * Before going live, ensure:
 *
 * 1. SPF Record - Add to your DNS:
 *    `v=spf1 include:_spf.postmarkapp.com ~all`
 *
 * 2. DKIM - Configure in your email provider dashboard
 *
 * 3. DMARC Record - Add to your DNS:
 *    `v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com`
 *
 * 4. Dedicated IP (optional) - For high volume, request from provider
 *
 * 5. Warm-up - Start with low volume and gradually increase
 *
 * 6. Unsubscribe Link - Required for marketing emails
 *
 * 7. Test with Mail-Tester.com before sending campaigns
 */
export const EMAIL_DELIVERABILITY_CHECKLIST = [
  "Configure SPF record in DNS",
  "Configure DKIM in email provider",
  "Add DMARC record in DNS",
  "Verify sending domain in email provider",
  "Test with mail-tester.com",
  "Include unsubscribe link in marketing emails",
  "Start with warm-up period for new domains",
];

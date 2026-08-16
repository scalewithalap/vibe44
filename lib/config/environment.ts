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
 *   log.debug('Development mode - skipping rate limit');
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
 * Disabled only in development.
 *
 * In production this must return true even when Upstash credentials are
 * missing, so edge rate limiting attempts Redis and fails closed instead of
 * silently allowing public traffic.
 */
export function shouldEnforceRateLimit(): boolean {
  if (isDevMode()) return false;
  return isRateLimitConfigured();
}

/**
 * Check whether Redis credentials are configured for rate limiting.
 */
export function isRateLimitConfigured(): boolean {
  return !!(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

/**
 * Check if the data caching layer should be active.
 *
 * When this returns false, `cachedQuery()` in `lib/cache` bypasses
 * `unstable_cache` entirely, so every call hits the database directly.
 * This ensures fresh data during local development.
 *
 * In production/test, returns true — enabling tag-based caching with
 * configurable TTLs per data category.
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

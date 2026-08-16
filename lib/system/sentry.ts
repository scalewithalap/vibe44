/**
 * =============================================================================
 * SENTRY ERROR CAPTURE UTILITY
 * =============================================================================
 *
 * Centralized error capture wrapper for Server Actions and API routes.
 * Imports from here instead of `@sentry/nextjs` to keep error handling
 * consistent and to enrich every error with contextual metadata.
 *
 * USAGE:
 * ```ts
 * import { captureError } from "@/lib/system/sentry";
 *
 * try {
 *   // ... server action logic
 * } catch (error) {
 *   captureError(error, "createCheckout");
 *   return { success: false, error: "Something went wrong" };
 * }
 * ```
 * =============================================================================
 */

import * as Sentry from "@sentry/nextjs";

// =============================================================================
// TYPES
// =============================================================================

interface ErrorContext {
  /** User ID for Sentry user context */
  userId?: string;
  /** Extra metadata attached to the Sentry event */
  extra?: Record<string, unknown>;
  /** Tags for filtering in Sentry dashboard */
  tags?: Record<string, string>;
}

// =============================================================================
// CAPTURE ERROR
// =============================================================================

/**
 * Capture an error with optional context and send it to Sentry.
 *
 * @param error - The caught error (Error, string, or unknown)
 * @param action - The name of the server action or handler (e.g. "createCheckout")
 * @param context - Optional user ID, extra data, or tags
 */
export function captureError(
  error: unknown,
  action: string,
  context?: ErrorContext,
): void {
  // Normalize to Error object
  const normalizedError =
    error instanceof Error ? error : new Error(String(error));

  // Set user context if provided
  if (context?.userId) {
    Sentry.setUser({ id: context.userId });
  }

  Sentry.captureException(normalizedError, {
    tags: {
      action,
      ...(context?.tags ?? {}),
    },
    extra: {
      action,
      ...(context?.extra ?? {}),
    },
  });
}

// =============================================================================
// SET USER CONTEXT
// =============================================================================

/**
 * Set the Sentry user context for subsequent error reports.
 * Call this after authentication to associate errors with specific users.
 */
export function setSentryUser(user: {
  id: string;
  email?: string;
  username?: string;
}): void {
  Sentry.setUser(user);
}

/**
 * Clear the Sentry user context (e.g. on logout).
 */
export function clearSentryUser(): void {
  Sentry.setUser(null);
}

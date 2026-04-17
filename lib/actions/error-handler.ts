/**
 * =============================================================================
 * SERVER ACTION ERROR HANDLER
 * =============================================================================
 *
 * Centralized error handling for server actions. Replaces the repeated pattern
 * of captureError + console.error + return { success: false, error }.
 *
 * @module lib/actions/error-handler
 * =============================================================================
 */

import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";

/**
 * Result shape returned by server actions.
 */
interface ActionErrorResult {
  success: false;
  error: string;
}

/**
 * Handles errors in server actions with consistent logging, error capture,
 * and response formatting.
 *
 * @param error - The caught error
 * @param context - The action name for logging and Sentry context
 * @param fallbackMessage - User-facing error message (typically a translated string)
 * @returns Standardized error result
 *
 * @example
 * ```ts
 * } catch (error) {
 *   return handleActionError(error, "createOrganization", tCommon("generic"));
 * }
 * ```
 */
export function handleActionError(
  error: unknown,
  context: string,
  fallbackMessage: string,
): ActionErrorResult {
  captureError(error, context);
  log.error(`[${context}] Error:`, error);
  return { success: false, error: fallbackMessage };
}

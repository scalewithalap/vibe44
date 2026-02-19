/**
 * =============================================================================
 * ACTION RESULT TYPE
 * =============================================================================
 *
 * Canonical response type for all server actions.
 * Import this instead of defining per-file ActionResult interfaces.
 * =============================================================================
 */

/**
 * Standard response type for server actions.
 *
 * Uses a simple interface shape that is compatible with both
 * discriminated-union patterns and loose property access.
 *
 * @example
 * // Success with data
 * return { success: true, data: { id: "abc" } };
 *
 * // Success without data
 * return { success: true };
 *
 * // Failure
 * return { success: false, error: "Something went wrong" };
 */
export interface ActionResult<T = void> {
  success: boolean;
  error?: string;
  data?: T;
}

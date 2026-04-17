/**
 * =============================================================================
 * SERVER ACTION WRAPPER
 * =============================================================================
 *
 * Higher-order function that eliminates boilerplate from authenticated server
 * actions. Handles auth check, translations, error capture, and consistent
 * return shapes.
 *
 * USAGE:
 * ```ts
 * export const myAction = withAuth(async (ctx) => {
 *   // ctx.userId, ctx.user, ctx.t are pre-resolved
 *   const data = await db.query.profiles.findFirst({ ... });
 *   return { success: true, data };
 * }, {
 *   translationNamespace: "Billing.serverActions",
 *   context: "myAction",
 * });
 * ```
 *
 * @module lib/actions/action-wrapper
 * =============================================================================
 */

import { createClient } from "@/lib/auth/server";
import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";
import { getTranslations } from "next-intl/server";
import type { User } from "@supabase/supabase-js";
import type { ActionResult } from "@/lib/types/action-result";

// =============================================================================
// TYPES
// =============================================================================

/** Translation accessor function type. */
type TranslationFn = (key: string, values?: Record<string, string>) => string;

/** Context provided to the handler function. */
export interface AuthContext {
  /** Authenticated user ID (UUID). */
  userId: string;
  /** Full Supabase Auth user object. */
  user: User;
  /** Translation accessor scoped to the configured namespace. */
  t: TranslationFn;
}

/** Configuration options for the wrapper. */
export interface WithAuthOptions {
  /**
   * i18n namespace for `getTranslations()`.
   * @default "Common.serverErrors"
   */
  translationNamespace?: string;
  /**
   * Context label for `captureError()` (e.g., function name).
   * @default "serverAction"
   */
  context?: string;
}

// =============================================================================
// WRAPPER
// =============================================================================

/**
 * Wraps an authenticated server action handler, eliminating boilerplate.
 *
 * 1. Authenticates via Supabase Auth
 * 2. Loads translations for the given namespace
 * 3. Executes the handler
 * 4. Catches errors → captureError + log.error + ActionResult
 */
export async function withAuth<T>(
  handler: (ctx: AuthContext) => Promise<ActionResult<T>>,
  options?: WithAuthOptions,
): Promise<ActionResult<T>> {
  const namespace = options?.translationNamespace ?? "Common.serverErrors";
  const context = options?.context ?? "serverAction";

  // 1. Authenticate
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const t = await getTranslations(namespace);
    return { success: false, error: t("unauthorized") };
  }

  // 2. Load translations
  const t = await getTranslations(namespace);

  // 3. Execute handler with context
  try {
    return await handler({ userId: user.id, user, t });
  } catch (error) {
    captureError(error, context);
    log.error(`[${context}] Error:`, error);
    return { success: false, error: t("serverError") };
  }
}

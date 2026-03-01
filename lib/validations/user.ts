/**
 * =============================================================================
 * USER VALIDATION SCHEMAS
 * =============================================================================
 *
 * Validation schemas for user profile operations.
 * Used by server actions and forms.
 *
 * Exported as a factory function for i18n support.
 * =============================================================================
 */

import { z } from "zod";

/**
 * Minimal translation function signature compatible with both
 * `useTranslations()` and `getTranslations()` from next-intl.
 */
type TranslationFn = (key: string) => string;

/**
 * Get User Profile Schema.
 */
export function getUserProfileSchema(t: TranslationFn) {
  return z.object({
    fullName: z.string().min(2, t("profileNameMin")),
    email: z.email().optional(),
  });
}

/** Type inference via ReturnType (no runtime instantiation) */
export type UserProfileValues = z.infer<
  ReturnType<typeof getUserProfileSchema>
>;

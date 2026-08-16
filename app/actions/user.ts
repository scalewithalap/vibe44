/**
 * =============================================================================
 * USER ACTIONS
 * =============================================================================
 *
 * Server actions for user profile management and account deletion.
 *
 * SECURITY MODEL:
 * - All actions require authenticated user via Supabase Auth
 * - Account deletion cascades through all related data via DB foreign keys
 * - Subscription cancellation happens before user deletion
 *
 * GDPR COMPLIANCE:
 * - Full data deletion (profile, subscriptions, invoices, etc.)
 * - Supabase Auth user deletion
 * - Activity log created before deletion for audit purposes
 * @see lib/services/account-deletion.ts for shared deletion logic
 * @see /lib/db/schema.ts for cascade delete configuration
 * =============================================================================
 */

"use server";

import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { createClient } from "@/lib/auth/server";
import { performAccountDeletion } from "@/lib/services/account-deletion";
import {
  getUserProfileSchema,
  type UserProfileValues,
} from "@/lib/validations/user";
import { getTranslations } from "next-intl/server";
import { eq } from "drizzle-orm";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { z } from "zod";
import { cachedQuery, CACHE_TAGS, CACHE_TTL } from "@/lib/config/cache";

/**
 * Get current user profile.
 */
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Use effective user ID (impersonated user if active, otherwise real user)
  const effectiveUserId = await getEffectiveUserId(user.id);

  // Cache user profile lookup — invalidated by revalidateTag(CACHE_TAGS.user)
  const getCachedProfile = cachedQuery(
    async () => {
      const [profile] = await db
        .select({
          id: profiles.id,
          email: profiles.email,
          fullName: profiles.fullName,
          avatarUrl: profiles.avatarUrl,
          role: profiles.role,
          subscriptionTier: profiles.subscriptionTier,
          onboardingCompleted: profiles.onboardingCompleted,
          onboardingStep: profiles.onboardingStep,
        })
        .from(profiles)
        .where(eq(profiles.id, effectiveUserId))
        .limit(1);

      return profile ?? null;
    },
    ["user-profile", effectiveUserId],
    { tags: [CACHE_TAGS.user], revalidate: CACHE_TTL.medium },
  );

  return getCachedProfile();
}

/**
 * Update user profile details.
 */
export async function updateProfile(values: UserProfileValues) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const tAuth = await getTranslations("Auth.serverActions");

  if (!user) {
    return { success: false, error: tAuth("unauthorized") };
  }

  const t = await getTranslations("Validations");
  const userProfileSchema = getUserProfileSchema(t);
  const validatedFields = userProfileSchema.safeParse(values);

  if (!validatedFields.success) {
    return { success: false, error: tAuth("invalidFields") };
  }

  const { fullName } = validatedFields.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    await db
      .update(profiles)
      .set({
        fullName,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, effectiveUserId));

    // Log activity
    const { logActivity } = await import("@/lib/activity");
    await logActivity({
      userId: user.id,
      action: "profile_update",
      description: `Updated profile${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "profile_update",
        description: `Profile updated by administrator`,
      });
    }

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    revalidateTag(CACHE_TAGS.user, "max");

    return { success: true };
  } catch (error) {
    captureError(error, "updateProfile");
    log.error("Failed to update profile:", error);
    return { success: false, error: tAuth("updateProfileError") };
  }
}

// =============================================================================
// ACCOUNT DELETION
// =============================================================================

/**
 * Validation schema for account deletion.
 * Requires explicit confirmation to prevent accidental deletion.
 */
const deleteAccountSchema = z.object({
  confirmation: z.literal("DELETE MY ACCOUNT"),
});

/**
 * Delete Account Input type definition.
 */
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;

/**
 * Permanently delete a user account and all associated data.
 *
 * DELETION ORDER:
 * 1. Validate user authentication
 * 2. Cancel any active subscriptions via payment provider
 * 3. Create audit log entry (before deletion for record)
 * 4. Delete profile (cascades to all related tables via FK constraints)
 * 5. Delete Supabase Auth user
 * 6. Sign out and redirect to home
 *
 * TABLES AFFECTED (via CASCADE):
 * - profiles (primary)
 * - subscriptions
 * - invoices
 * - projects
 * - notification_preferences
 * - activity_logs
 * - api_keys
 * - ai_conversations → ai_messages
 * - support_tickets → ticket_replies
 * - affiliates → referrals
 *
 * @param input - Requires confirmation string "DELETE MY ACCOUNT"
 * @returns Success/error result
 *
 * @example
 * ```ts
 * const result = await deleteAccount({ confirmation: "DELETE MY ACCOUNT" });
 * if (!result.success) {
 *   toast.error(result.error);
 * }
 * ```
 */
export async function deleteAccount(input: DeleteAccountInput): Promise<{
  success: boolean;
  error?: string;
}> {
  const t = await getTranslations("Auth.serverActions");
  // ---------------------------------------------------------------------------
  // Step 1: Validate input
  // ---------------------------------------------------------------------------
  const validated = deleteAccountSchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: t("deleteConfirmation"),
    };
  }

  // ---------------------------------------------------------------------------
  // Step 2: Authenticate user
  // ---------------------------------------------------------------------------
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  // ---------------------------------------------------------------------------
  // Step 3: Perform deletion via shared service
  // ---------------------------------------------------------------------------
  const effectiveUserId = await getEffectiveUserId(user.id);

  // If impersonating, we need the target user's email for the audit log
  let targetEmail = user.email ?? "";
  if (user.id !== effectiveUserId) {
    const [targetProfile] = await db
      .select({ email: profiles.email })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId))
      .limit(1);
    if (targetProfile) {
      targetEmail = targetProfile.email;
    }
  }

  const result = await performAccountDeletion(effectiveUserId, targetEmail);

  if (!result.success) {
    return {
      success: false,
      error: t("deleteAccountError"),
    };
  }

  // ---------------------------------------------------------------------------
  // Step 4: Sign out and redirect
  // ---------------------------------------------------------------------------
  await supabase.auth.signOut();

  // Redirect happens outside try-catch because it throws
  redirect("/?deleted=true");
}

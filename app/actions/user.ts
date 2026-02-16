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
 *
 * @see /lib/db/schema.ts for cascade delete configuration
 * =============================================================================
 */

"use server";

import { captureError } from "@/lib/system/sentry";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { profiles, activityLogs, subscriptions } from "@/lib/db/schema";
import { createClient } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import {
  getUserProfileSchema,
  type UserProfileValues,
} from "@/lib/validations/user";
import { getTranslations } from "next-intl/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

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

  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.id, user.id),
  });

  return profile;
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
    await db
      .update(profiles)
      .set({
        fullName,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, user.id));

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    captureError(error, "updateProfile");
    console.error("Failed to update profile:", error);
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

  const userId = user.id;

  try {
    // -------------------------------------------------------------------------
    // Step 3: Cancel active subscriptions
    // -------------------------------------------------------------------------
    const activeSubscription = await db.query.subscriptions.findFirst({
      where: eq(subscriptions.userId, userId),
    });

    if (
      activeSubscription &&
      activeSubscription.status === "active" &&
      activeSubscription.providerSubscriptionId
    ) {
      try {
        // Dynamically import to avoid circular dependencies
        const { getPaymentProvider } = await import("@/lib/payments");
        const provider = await getPaymentProvider();
        await provider.cancelSubscription(
          activeSubscription.providerSubscriptionId,
          true, // Immediate cancellation
        );
      } catch (subError) {
        captureError(subError, "cancelSubscription");
        console.error("Failed to cancel subscription:", subError);
        // Continue with deletion even if subscription cancellation fails
        // The webhook will eventually mark it as canceled
      }
    }

    // -------------------------------------------------------------------------
    // Step 4: Create audit log (before cascade delete)
    // -------------------------------------------------------------------------
    await db.insert(activityLogs).values({
      userId,
      action: "account_deleted",
      description: "User initiated account deletion",
      metadata: JSON.stringify({
        email: user.email,
        deletedAt: new Date().toISOString(),
      }),
    });

    // -------------------------------------------------------------------------
    // Step 5: Delete profile (cascades to all related data)
    // -------------------------------------------------------------------------
    await db.delete(profiles).where(eq(profiles.id, userId));

    // -------------------------------------------------------------------------
    // Step 6: Delete Supabase Auth user
    // -------------------------------------------------------------------------
    const adminClient = getSupabaseAdmin();
    const { error: authDeleteError } =
      await adminClient.auth.admin.deleteUser(userId);

    if (authDeleteError) {
      console.error("Failed to delete auth user:", authDeleteError);
      // Profile is already deleted, so we can't easily recover
      // But the auth user will be orphaned without a profile
    }

    // -------------------------------------------------------------------------
    // Step 7: Sign out and redirect
    // -------------------------------------------------------------------------
    await supabase.auth.signOut();
  } catch (error) {
    captureError(error, "accountDeletion");
    console.error("Account deletion failed:", error);
    return {
      success: false,
      error: t("deleteAccountError"),
    };
  }

  // Redirect happens outside try-catch because it throws
  redirect("/?deleted=true");
}

/**
 * =============================================================================
 * ACCOUNT DELETION SERVICE
 * =============================================================================
 *
 * Shared service for permanently deleting a user account and all associated
 * data. Used by both the Server Action (`app/actions/user.ts`) and the API
 * Route (`app/api/user/delete-account/route.ts`) to guarantee consistent
 * behaviour.
 *
 * DELETION ORDER:
 * 1. Cancel active subscriptions via payment provider
 * 2. Create audit log entry (before cascade for traceability)
 * 3. Delete profile row (cascades to all FK-linked tables)
 * 4. Clean up avatar files in Supabase Storage
 * 5. Delete Supabase Auth user via admin client
 *
 * @module lib/services/account-deletion
 * =============================================================================
 */

import { db } from "@/lib/db";
import {
  profiles,
  activityLogs,
  authEvents,
  subscriptions,
  waitlistSubscribers,
} from "@/lib/db/schema";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { eq } from "drizzle-orm";

// =============================================================================
// TYPES
// =============================================================================

/** Result returned by the core deletion function. */
export interface AccountDeletionResult {
  success: boolean;
  /** Present only when `success` is `false`. */
  error?: string;
}

// =============================================================================
// CORE DELETION LOGIC
// =============================================================================

/**
 * Permanently deletes a user account and all associated data.
 *
 * This function is the **single source of truth** for account deletion.
 * Both the Server Action and the API Route delegate to it.
 *
 * @param userId - Supabase Auth user ID (UUID)
 * @param email  - User email (for audit log metadata)
 * @returns `AccountDeletionResult`
 */
export async function performAccountDeletion(
  userId: string,
  email: string,
): Promise<AccountDeletionResult> {
  try {
    // -------------------------------------------------------------------------
    // Step 1: Cancel active subscriptions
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
        const { getPaymentProvider } = await import("@/lib/payments");
        const provider = await getPaymentProvider();
        await provider.cancelSubscription(
          activeSubscription.providerSubscriptionId,
          true, // Immediate cancellation
        );
      } catch (subError) {
        log.error("Failed to cancel subscription:", subError);
        captureError(subError, "accountDeletion:cancelSubscription");
        return {
          success: false,
          error:
            "Could not cancel active subscription. Please contact support before deleting your account.",
        };
      }
    }

    // -------------------------------------------------------------------------
    // Step 2: Audit log (written before cascade deletes the logs table rows)
    // -------------------------------------------------------------------------
    await db.insert(activityLogs).values({
      userId,
      action: "account_deleted",
      description: "User initiated account deletion",
      metadata: JSON.stringify({
        email,
        deletedAt: new Date().toISOString(),
      }),
    });

    await db.insert(authEvents).values({
      eventType: "account_deleted",
      severity: "warning",
      email,
      userId,
      metadata: JSON.stringify({
        deletedAt: new Date().toISOString(),
        retainedAfterProfileCascade: true,
      }),
    });

    // -------------------------------------------------------------------------
    // Step 3: Delete profile (cascade handles all FK-linked rows)
    // -------------------------------------------------------------------------
    await db.delete(profiles).where(eq(profiles.id, userId));

    // -------------------------------------------------------------------------
    // Step 4: Clean up avatar files in Supabase Storage
    // -------------------------------------------------------------------------
    try {
      const supabase = createServiceRoleClient();
      await supabase.storage
        .from("avatars")
        .remove([
          `${userId}/avatar.jpg`,
          `${userId}/avatar.png`,
          `${userId}/avatar.webp`,
        ]);
    } catch (storageError) {
      captureError(storageError, "accountDeletion:avatarCleanup");
      // Non-critical — continue even if storage cleanup fails
    }

    // -------------------------------------------------------------------------
    // Step 5: Delete Supabase Auth user (admin client required)
    // -------------------------------------------------------------------------
    try {
      const adminClient = getSupabaseAdmin();
      const { error: deleteError } =
        await adminClient.auth.admin.deleteUser(userId);

      if (deleteError) {
        log.error("Failed to delete auth user:", deleteError);
        captureError(deleteError, "accountDeletion:authDeleteError");
        // Profile is already deleted — the auth user will be orphaned
      }
    } catch (adminError) {
      captureError(adminError, "accountDeletion:authDelete");
      // Continue — data is deleted, auth user is orphaned but harmless
    }

    // -------------------------------------------------------------------------
    // Step 6: Remove from waitlist (PII cleanup)
    // -------------------------------------------------------------------------
    try {
      await db
        .delete(waitlistSubscribers)
        .where(eq(waitlistSubscribers.email, email));
    } catch (waitlistError) {
      captureError(waitlistError, "accountDeletion:waitlistCleanup");
      // Non-critical — continue
    }

    return { success: true };
  } catch (error) {
    log.error("Account deletion failed:", error);
    captureError(error, "accountDeletion");
    return {
      success: false,
      error: error instanceof Error ? error.message : "Account deletion failed",
    };
  }
}

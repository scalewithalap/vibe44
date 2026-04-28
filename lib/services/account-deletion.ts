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
 * 2. Remove user-owned storage objects from all upload buckets
 * 3. Remove non-cascading email-based waitlist data
 * 4. Create audit log entry (before auth cascade for traceability)
 * 5. Delete Supabase Auth user via admin client
 *
 * @module lib/services/account-deletion
 * =============================================================================
 */

import { db } from "@/lib/db";
import {
  activityLogs,
  authEvents,
  subscriptions,
  waitlistSubscribers,
} from "@/lib/db/schema";
import { config } from "@/lib/config";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { and, eq, inArray } from "drizzle-orm";
import type { PaymentProviderType, SubscriptionStatus } from "@/lib/payments";

// =============================================================================
// TYPES
// =============================================================================

/** Result returned by the core deletion function. */
export interface AccountDeletionResult {
  success: boolean;
  /** Present only when `success` is `false`. */
  error?: string;
}

const CANCELLABLE_SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
  "active",
  "trialing",
  "past_due",
  "unpaid",
  "paused",
];

const PAYMENT_PROVIDER_TYPES = new Set<PaymentProviderType>([
  "stripe",
  "polar",
  "lemon-squeezy",
  "dodo",
  "creem",
]);

function isPaymentProviderType(value: string): value is PaymentProviderType {
  return PAYMENT_PROVIDER_TYPES.has(value as PaymentProviderType);
}

// =============================================================================
// CORE DELETION LOGIC
// =============================================================================

async function removeUserStorageObjects(userId: string): Promise<void> {
  const supabase = createServiceRoleClient();

  await Promise.all(
    config.storage.allowedBuckets.map(async (bucket) => {
      const bucketClient = supabase.storage.from(bucket);
      const { data: files, error: listError } = await bucketClient.list(
        userId,
        { limit: 1000 },
      );

      if (listError) {
        throw listError;
      }

      const paths = (files ?? [])
        .map((file) => file.name)
        .filter(
          (name): name is string =>
            typeof name === "string" && name.length > 0,
        )
        .map((name) => `${userId}/${name}`);

      if (paths.length === 0) return;

      const { error: removeError } = await bucketClient.remove(paths);
      if (removeError) {
        throw removeError;
      }
    }),
  );
}

/**
 * Permanently deletes a user account and all associated data.
 *
 * This function is the single source of truth for account deletion.
 * Both the Server Action and the API Route delegate to it.
 *
 * @param userId - Supabase Auth user ID (UUID)
 * @param email - User email (for audit log metadata)
 * @returns Account deletion result
 */
export async function performAccountDeletion(
  userId: string,
  email: string,
): Promise<AccountDeletionResult> {
  try {
    // -------------------------------------------------------------------------
    // Step 1: Cancel active subscriptions
    // -------------------------------------------------------------------------
    const activeSubscriptions = await db.query.subscriptions.findMany({
      where: and(
        eq(subscriptions.userId, userId),
        inArray(subscriptions.status, CANCELLABLE_SUBSCRIPTION_STATUSES),
      ),
      columns: {
        id: true,
        provider: true,
        providerSubscriptionId: true,
        status: true,
      },
    });

    for (const subscription of activeSubscriptions) {
      if (!subscription.providerSubscriptionId) {
        log.error(
          "Active subscription is missing a provider subscription ID:",
          subscription.id,
        );
        return {
          success: false,
          error:
            "Could not cancel active subscription. Please contact support before deleting your account.",
        };
      }

      if (!isPaymentProviderType(subscription.provider)) {
        log.error(
          "Active subscription has an unsupported payment provider:",
          subscription.provider,
        );
        return {
          success: false,
          error:
            "Could not cancel active subscription. Please contact support before deleting your account.",
        };
      }

      try {
        const { getPaymentProviderByType } = await import("@/lib/payments");
        const provider = await getPaymentProviderByType(subscription.provider);
        await provider.cancelSubscription(
          subscription.providerSubscriptionId,
          true,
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
    // Step 2: Clean up Supabase Storage before the auth cascade removes the
    // profile. Storage objects are outside DB cascade semantics, so a cleanup
    // failure blocks deletion instead of leaving retained user files behind.
    // -------------------------------------------------------------------------
    try {
      await removeUserStorageObjects(userId);
    } catch (storageError) {
      log.error("Failed to clean up user storage:", storageError);
      captureError(storageError, "accountDeletion:storageCleanup");
      return {
        success: false,
        error:
          "Could not remove all stored files. Please try again or contact support.",
      };
    }

    // -------------------------------------------------------------------------
    // Step 3: Remove from waitlist (PII cleanup not covered by profile cascade)
    // -------------------------------------------------------------------------
    await db
      .delete(waitlistSubscribers)
      .where(eq(waitlistSubscribers.email, email));

    // -------------------------------------------------------------------------
    // Step 4: Audit log (written before auth deletion cascades profile data)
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
    // Step 5: Delete Supabase Auth user. The SQL schema links profiles.id to
    // auth.users(id) ON DELETE CASCADE, so this is the canonical destructive
    // operation for profile-linked application data.
    // -------------------------------------------------------------------------
    try {
      const adminClient = getSupabaseAdmin();
      const { error: deleteError } =
        await adminClient.auth.admin.deleteUser(userId);

      if (deleteError) {
        log.error("Failed to delete auth user:", deleteError);
        captureError(deleteError, "accountDeletion:authDeleteError");
        return {
          success: false,
          error:
            "Could not delete authentication record. Please try again or contact support.",
        };
      }
    } catch (adminError) {
      captureError(adminError, "accountDeletion:authDelete");
      return {
        success: false,
        error:
          "Could not delete authentication record. Please try again or contact support.",
      };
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

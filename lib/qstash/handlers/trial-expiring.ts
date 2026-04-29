/**
 * =============================================================================
 * TRIAL EXPIRING HANDLER
 * =============================================================================
 *
 * Sends email notifications to users whose trial is about to expire.
 * Scheduled via QStash to run at specific intervals before trial end.
 *
 * USAGE:
 * ```ts
 * await scheduleTask('/api/qstash', {
 *   type: 'trial-expiring',
 *   userId: 'user_123',
 *   daysLeft: 3,
 * }, '3d');
 * ```
 * =============================================================================
 */

import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendTrialExpiringEmail } from "@/lib/email";
import type { TaskPayload } from "@/lib/qstash";
import { config } from "@/lib/config";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// HANDLER
// =============================================================================

/**
 * Handle trial expiration warning task.
 * Sends an email to the user notifying them that their trial is ending.
 */
export async function handleTrialExpiring(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  const userId = payload.userId as string | undefined;
  const daysLeft = (payload.daysLeft as number) ?? 3;

  if (!userId) {
    return { success: false, message: "Missing userId in payload" };
  }

  try {
    // Get user profile
    const [user] = await db
      .select({
        email: profiles.email,
        fullName: profiles.fullName,
        subscriptionTier: profiles.subscriptionTier,
      })
      .from(profiles)
      .where(eq(profiles.id, userId))
      .limit(1);

    if (!user) {
      return { success: false, message: `User ${userId} not found` };
    }

    if (!user.email) {
      return { success: false, message: `User ${userId} has no email` };
    }

    // Get base URL for upgrade link
    const baseUrl = config.app.url;

    // Resolve tier config from PRICING_TIERS (single source of truth)
    const tierId = user.subscriptionTier ?? getDefaultTierId();
    const tierConfig = getPricingTier(tierId);
    const planName = tierConfig?.name ?? tierId;
    const features = tierConfig?.features ?? [];

    await sendTrialExpiringEmail({
      to: user.email,
      name: user.fullName || "buddy",
      daysRemaining: daysLeft,
      planName,
      upgradeUrl: `${baseUrl}/pricing`,
      features,
    });

    log.debug(
      `[TrialExpiring] Sent email to ${user.email} - ${daysLeft} days left`,
    );

    return {
      success: true,
      message: `Trial expiration email sent to ${user.email}`,
    };
  } catch (error) {
    log.error("[TrialExpiring] Failed to send email:", error);
    captureError(error, "qstash_trial_expiring_failed");
    throw error;
  }
}

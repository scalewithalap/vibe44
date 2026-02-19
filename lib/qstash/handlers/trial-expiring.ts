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
import type { TaskPayload } from "@/app/api/qstash/route";
import { config } from "@/lib/config";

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
      .select()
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

    // Send trial expiring email
    await sendTrialExpiringEmail({
      to: user.email,
      name: user.fullName || "there",
      daysRemaining: daysLeft,
      planName: "Pro",
      upgradeUrl: `${baseUrl}/pricing`,
      features: [
        "Unlimited projects",
        "Priority support",
        "Advanced analytics",
      ],
    });

    console.log(
      `[TrialExpiring] Sent email to ${user.email} - ${daysLeft} days left`,
    );

    return {
      success: true,
      message: `Trial expiration email sent to ${user.email}`,
    };
  } catch (error) {
    console.error("[TrialExpiring] Failed to send email:", error);
    throw error;
  }
}

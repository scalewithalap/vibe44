/**
 * =============================================================================
 * SUBSCRIPTION REMINDER HANDLER
 * =============================================================================
 *
 * Sends subscription renewal reminders to users before their subscription
 * is about to renew or expire.
 *
 * USAGE:
 * ```ts
 * await scheduleTask('/api/qstash', {
 *   type: 'subscription-reminder',
 *   userId: 'user_123',
 *   action: 'renewal',
 *   daysUntil: 7,
 * }, '7d');
 * ```
 * =============================================================================
 */

import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendEmail } from "@/lib/email";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

/** Escape HTML entities to prevent XSS in email templates. */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// =============================================================================
// TYPES
// =============================================================================

import type { TaskPayload } from "@/lib/qstash";

// =============================================================================
// HANDLER
// =============================================================================

/**
 * Handle subscription reminder task.
 * Sends an email to remind users about upcoming subscription events.
 */
export async function handleSubscriptionReminder(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  const userId = payload.userId as string | undefined;
  const action = (payload.action as "renewal" | "expiration") || "renewal";
  const daysUntil = (payload.daysUntil as number) ?? 7;

  if (!userId) {
    return { success: false, message: "Missing userId in payload" };
  }

  try {
    // Get user profile and subscription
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

    // Resolve display name from PRICING_TIERS (single source of truth)
    const tierId = user.subscriptionTier ?? getDefaultTierId();
    const planName = getPricingTier(tierId)?.name ?? tierId;

    // Compose email based on action type
    const subject =
      action === "renewal"
        ? `Your ${planName} subscription renews in ${daysUntil} days`
        : `Your ${planName} subscription expires in ${daysUntil} days`;

    const html =
      action === "renewal"
        ? `
          <h1>Subscription Renewal Reminder</h1>
          <p>Hi ${escapeHtml(user.fullName || "there")},</p>
          <p>Your <strong>${planName}</strong> subscription will automatically renew in <strong>${daysUntil} days</strong>.</p>
          <p>If you'd like to make any changes to your subscription, please visit your billing settings.</p>
          <p>Thanks for being a valued customer!</p>
        `
        : `
          <h1>Subscription Expiring Soon</h1>
          <p>Hi ${user.fullName || "there"},</p>
          <p>Your <strong>${planName}</strong> subscription will expire in <strong>${daysUntil} days</strong>.</p>
          <p>To continue enjoying all features, please renew your subscription.</p>
          <p>We'd love to have you stay!</p>
        `;

    // Send email and verify result
    const emailResult = await sendEmail({
      to: user.email,
      subject,
      html,
    });

    if (!emailResult.success) {
      log.error(
        `[SubscriptionReminder] Email send failed for ${user.email}:`,
        emailResult.error,
      );
      captureError(emailResult.error, "qstash_subscription_reminder_send_failed");
      return {
        success: false,
        message: `Failed to send ${action} reminder to ${user.email}: ${emailResult.error}`,
      };
    }

    log.debug(
      `[SubscriptionReminder] Sent ${action} reminder to ${user.email}`,
    );

    return {
      success: true,
      message: `Subscription ${action} reminder sent to ${user.email}`,
    };
  } catch (error) {
    log.error("[SubscriptionReminder] Failed to send email:", error);
    captureError(error, "qstash_subscription_reminder_failed");
    throw error;
  }
}

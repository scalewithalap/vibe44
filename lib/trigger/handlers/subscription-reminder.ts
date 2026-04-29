/**
 * =============================================================================
 * TRIGGER.DEV — SUBSCRIPTION REMINDER
 * =============================================================================
 *
 * On-demand task triggered before a subscription renews or expires.
 * Sends a reminder email with subscription details.
 *
 * Mirrors: lib/qstash/handlers/subscription-reminder.ts
 *
 * USAGE (from Server Action or API Route):
 * ```ts
 * import type { subscriptionReminderTask } from "@/trigger/subscription-reminder";
 * import { tasks } from "@trigger.dev/sdk";
 *
 * await tasks.trigger<typeof subscriptionReminderTask>("subscription-reminder", {
 *   userId: "user_123",
 *   action: "renewal",
 *   daysUntil: 7,
 * });
 * ```
 * =============================================================================
 */

import { task, logger } from "@trigger.dev/sdk";
import { z } from "zod";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendEmail } from "@/lib/email";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";

/** Escape HTML entities to prevent XSS in email templates. */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const SubscriptionReminderPayload = z.object({
  userId: z.string().min(1),
  action: z.enum(["renewal", "expiration"]).default("renewal"),
  daysUntil: z.number().int().positive().default(7),
});

/**
 * Subscription Reminder Task.
 */
export const subscriptionReminderTask = task({
  id: "subscription-reminder",
  maxDuration: 30,
  retry: {
    maxAttempts: 3,
  },
  run: async (payload: z.infer<typeof SubscriptionReminderPayload>) => {
    const parsed = SubscriptionReminderPayload.parse(payload);

    const [user] = await db
      .select({
        email: profiles.email,
        fullName: profiles.fullName,
        subscriptionTier: profiles.subscriptionTier,
      })
      .from(profiles)
      .where(eq(profiles.id, parsed.userId))
      .limit(1);

    if (!user) {
      logger.warn("User not found", { userId: parsed.userId });
      return { success: false, reason: "user_not_found" };
    }

    if (!user.email) {
      logger.warn("User has no email", { userId: parsed.userId });
      return { success: false, reason: "no_email" };
    }

    // Resolve display name from PRICING_TIERS (single source of truth)
    const tierId = user.subscriptionTier ?? getDefaultTierId();
    const planName = getPricingTier(tierId)?.name ?? tierId;

    const subject =
      parsed.action === "renewal"
        ? `Your ${planName} subscription renews in ${parsed.daysUntil} days`
        : `Your ${planName} subscription expires in ${parsed.daysUntil} days`;

    const html =
      parsed.action === "renewal"
        ? `
          <h1>Subscription Renewal Reminder</h1>
          <p>Hi ${escapeHtml(user.fullName || "buddy")},</p>
          <p>Your <strong>${planName}</strong> subscription will automatically renew in <strong>${parsed.daysUntil} days</strong>.</p>
          <p>If you'd like to make any changes to your subscription, please visit your billing settings.</p>
          <p>Thanks for being a valued customer!</p>
        `
        : `
          <h1>Subscription Expiring Soon</h1>
          <p>Hi ${escapeHtml(user.fullName || "buddy")},</p>
          <p>Your <strong>${planName}</strong> subscription will expire in <strong>${parsed.daysUntil} days</strong>.</p>
          <p>To continue enjoying all features, please renew your subscription.</p>
          <p>We'd love to have you stay!</p>
        `;

    const emailResult = await sendEmail({ to: user.email, subject, html });

    if (!emailResult.success) {
      logger.error("Subscription reminder email send failed", {
        userId: parsed.userId,
        error: emailResult.error,
      });
      return { success: false, email: user.email, action: parsed.action };
    }

    logger.info("Subscription reminder sent", {
      userId: parsed.userId,
      action: parsed.action,
      email: user.email,
    });

    return { success: true, email: user.email, action: parsed.action };
  },
});

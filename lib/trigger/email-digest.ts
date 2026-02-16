/**
 * =============================================================================
 * TRIGGER.DEV — WEEKLY EMAIL DIGEST
 * =============================================================================
 *
 * Scheduled weekly task that sends a summary digest to active users.
 * Includes recent activity, open tickets, and usage stats.
 *
 * Schedule: Every Sunday at 9:00 AM UTC
 * =============================================================================
 */

import { schedules, logger } from "@trigger.dev/sdk";
import { db } from "@/lib/db";
import {
  profiles,
  activityLogs,
  supportTickets,
  subscriptions,
} from "@/lib/db/schema";
import { eq, gte, and, count, isNotNull } from "drizzle-orm";
import { sendEmail } from "@/lib/email";

/**
 * Email Digest Task.
 */
export const emailDigestTask = schedules.task({
  id: "email-digest",
  cron: "0 9 * * 0", // Every Sunday at 9:00 AM UTC
  maxDuration: 600, // 10 minutes max (batch email sending)
  retry: {
    maxAttempts: 2,
  },
  run: async () => {
    const stats = { checked: 0, sent: 0, skipped: 0, errors: 0 };

    // Get the date range for the past week
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Get active users with email (those who have logged in recently or have subs)
    const activeUsers = await db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        subscriptionTier: profiles.subscriptionTier,
        creditsUsed: profiles.creditsUsed,
      })
      .from(profiles)
      .where(isNotNull(profiles.email))
      .limit(200);

    stats.checked = activeUsers.length;

    for (const user of activeUsers) {
      if (!user.email) {
        stats.skipped++;
        continue;
      }

      try {
        // Get activity count for the week
        const [activityResult] = await db
          .select({ total: count() })
          .from(activityLogs)
          .where(
            and(
              eq(activityLogs.userId, user.id),
              gte(activityLogs.createdAt, weekAgo),
            ),
          );

        const activityCount = activityResult?.total ?? 0;

        // Get open ticket count
        const [ticketResult] = await db
          .select({ total: count() })
          .from(supportTickets)
          .where(
            and(
              eq(supportTickets.userId, user.id),
              eq(supportTickets.status, "open"),
            ),
          );

        const openTickets = ticketResult?.total ?? 0;

        // Get subscription status
        const [sub] = await db
          .select({ status: subscriptions.status })
          .from(subscriptions)
          .where(eq(subscriptions.userId, user.id))
          .limit(1);

        // Skip digest if user had zero activity and no open items
        if (activityCount === 0 && openTickets === 0) {
          stats.skipped++;
          continue;
        }

        const baseUrl = process.env.NEXT_PUBLIC_APP_URL;

        const html = `
          <h1>Your Weekly Digest</h1>
          <p>Hi ${user.fullName || "there"}, here's your activity summary for the past week:</p>
          
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr style="border-bottom:1px solid #eee;">
              <td style="padding:8px;font-weight:bold;">📊 Activity Events</td>
              <td style="padding:8px;text-align:right;">${activityCount}</td>
            </tr>
            <tr style="border-bottom:1px solid #eee;">
              <td style="padding:8px;font-weight:bold;">🎫 Open Tickets</td>
              <td style="padding:8px;text-align:right;">${openTickets}</td>
            </tr>
            <tr style="border-bottom:1px solid #eee;">
              <td style="padding:8px;font-weight:bold;">📈 Credits Used</td>
              <td style="padding:8px;text-align:right;">${user.creditsUsed ?? 0}</td>
            </tr>
            <tr>
              <td style="padding:8px;font-weight:bold;">💳 Plan</td>
              <td style="padding:8px;text-align:right;">${user.subscriptionTier || "Free"} (${sub?.status || "inactive"})</td>
            </tr>
          </table>

          <p style="margin-top:24px;">
            <a href="${baseUrl}/dashboard" style="display:inline-block;padding:12px 24px;background:#6366f1;color:#fff;text-decoration:none;border-radius:8px;">
              View Dashboard →
            </a>
          </p>
        `;

        await sendEmail({
          to: user.email,
          subject: `Your Weekly Summary — ${activityCount} events this week`,
          html,
        });

        stats.sent++;
      } catch (error) {
        stats.errors++;
        logger.error("Failed to send digest", {
          userId: user.id,
          error: String(error),
        });
      }
    }

    logger.info("Email digest complete", stats);

    return stats;
  },
});

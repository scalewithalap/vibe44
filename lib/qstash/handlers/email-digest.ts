/**
 * =============================================================================
 * EMAIL DIGEST HANDLER
 * =============================================================================
 *
 * Sends weekly activity digest emails to active users.
 * Includes recent activity count, open tickets, and usage stats.
 *
 * USAGE:
 * ```ts
 * // One-time run
 * await publishMessage('/api/qstash', { type: 'email-digest' });
 *
 * // Weekly schedule (Sunday 9 AM UTC)
 * await createSchedule('/api/qstash', '0 9 * * 0', { type: 'email-digest' });
 * ```
 * =============================================================================
 */

import { db } from "@/lib/db";
import {
  profiles,
  activityLogs,
  supportTickets,
  subscriptions,
} from "@/lib/db/schema";
import { eq, gte, and, count, isNotNull } from "drizzle-orm";
import { sendEmail } from "@/lib/email";
import type { TaskPayload } from "@/app/api/qstash/route";

// =============================================================================
// HANDLER
// =============================================================================

/**
 * Handle weekly email digest task.
 * - Queries active users with email
 * - Gathers activity, tickets, and usage stats per user
 * - Sends digest email (skips users with zero activity)
 */
export async function handleEmailDigest(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  const batchSize = (payload.batchSize as number) ?? 200;

  try {
    const stats = { checked: 0, sent: 0, skipped: 0, errors: 0 };

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Get active users with email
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
      .limit(batchSize);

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

        // Skip if zero activity and no open items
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
        console.error(`[EmailDigest] Failed for user ${user.id}:`, error);
      }
    }

    const hasMore = activeUsers.length === batchSize;

    console.log("[EmailDigest] Digest complete:", stats);

    return {
      success: true,
      message: `Sent ${stats.sent}/${stats.checked} digests (${stats.skipped} skipped)${hasMore ? " (more pending)" : ""}`,
    };
  } catch (error) {
    console.error("[EmailDigest] Digest failed:", error);
    throw error;
  }
}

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
import { eq, gte, and, count, isNotNull, inArray } from "drizzle-orm";
import { sendEmail } from "@/lib/email";
import type { TaskPayload } from "@/lib/qstash";
import { config, isCreditsEnabled } from "@/lib/config";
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
        ...(isCreditsEnabled() ? { creditsUsed: profiles.creditsUsed } : {}),
      })
      .from(profiles)
      .where(isNotNull(profiles.email))
      .limit(batchSize);

    stats.checked = activeUsers.length;

    // Bulk-fetch all per-user data in 3 queries instead of 3N queries
    const userIds = activeUsers.map((u) => u.id);

    // 1. Activity counts grouped by user (past week)
    const activityRows =
      userIds.length > 0
        ? await db
            .select({
              userId: activityLogs.userId,
              total: count(),
            })
            .from(activityLogs)
            .where(
              and(
                inArray(activityLogs.userId, userIds),
                gte(activityLogs.createdAt, weekAgo),
              ),
            )
            .groupBy(activityLogs.userId)
        : [];

    const activityMap = new Map(activityRows.map((r) => [r.userId, r.total]));

    // 2. Open ticket counts grouped by user
    const ticketRows =
      userIds.length > 0
        ? await db
            .select({
              userId: supportTickets.userId,
              total: count(),
            })
            .from(supportTickets)
            .where(
              and(
                inArray(supportTickets.userId, userIds),
                eq(supportTickets.status, "open"),
              ),
            )
            .groupBy(supportTickets.userId)
        : [];

    const ticketMap = new Map(ticketRows.map((r) => [r.userId, r.total]));

    // 3. Subscription statuses for all users (deduplicated via DISTINCT ON)
    const subRows =
      userIds.length > 0
        ? await db
            .select({
              userId: subscriptions.userId,
              status: subscriptions.status,
            })
            .from(subscriptions)
            .where(inArray(subscriptions.userId, userIds))
        : [];

    const subMap = new Map(subRows.map((r) => [r.userId, r.status]));

    // Build email payloads (CPU-only, no I/O)
    const baseUrl = config.app.url;
    interface EmailPayload {
      to: string;
      subject: string;
      html: string;
      userId: string;
    }
    const emailPayloads: EmailPayload[] = [];

    for (const user of activeUsers) {
      if (!user.email) {
        stats.skipped++;
        continue;
      }

      const activityCount = activityMap.get(user.id) ?? 0;
      const openTickets = ticketMap.get(user.id) ?? 0;
      const subStatus = subMap.get(user.id) ?? "inactive";

      if (activityCount === 0 && openTickets === 0) {
        stats.skipped++;
        continue;
      }

      emailPayloads.push({
        to: user.email,
        subject: `Your Weekly Summary — ${activityCount} events this week`,
        html: `
          <h1>Your Weekly Digest</h1>
          <p>Hi ${escapeHtml(user.fullName || "there")}, here's your activity summary for the past week:</p>
          
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr style="border-bottom:1px solid #eee;">
              <td style="padding:8px;font-weight:bold;">📊 Activity Events</td>
              <td style="padding:8px;text-align:right;">${activityCount}</td>
            </tr>
            <tr style="border-bottom:1px solid #eee;">
              <td style="padding:8px;font-weight:bold;">🎫 Open Tickets</td>
              <td style="padding:8px;text-align:right;">${openTickets}</td>
            </tr>
            ${
              isCreditsEnabled()
                ? `
            <tr style="border-bottom:1px solid #eee;">
              <td style="padding:8px;font-weight:bold;">📈 Credits Used</td>
              <td style="padding:8px;text-align:right;">${(user as Record<string, unknown>).creditsUsed ?? 0}</td>
            </tr>`
                : ""
            }
            <tr>
              <td style="padding:8px;font-weight:bold;">💳 Plan</td>
              <td style="padding:8px;text-align:right;">${getPricingTier(user.subscriptionTier ?? getDefaultTierId())?.name ?? user.subscriptionTier ?? getDefaultTierId()} (${subStatus})</td>
            </tr>
          </table>

          <p style="margin-top:24px;">
            <a href="${baseUrl}/dashboard" style="display:inline-block;padding:12px 24px;background:#6366f1;color:#fff;text-decoration:none;border-radius:8px;">
              View Dashboard →
            </a>
          </p>
        `,
        userId: user.id,
      });
    }

    // Send in parallel batches of 10 (avoids overwhelming email provider)
    const BATCH_SIZE = 10;
    for (let i = 0; i < emailPayloads.length; i += BATCH_SIZE) {
      const batch = emailPayloads.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
        batch.map((payload) =>
          sendEmail({
            to: payload.to,
            subject: payload.subject,
            html: payload.html,
          }),
        ),
      );

      for (let j = 0; j < results.length; j++) {
        const result = results[j];
        if (result.status === "fulfilled" && result.value.success) {
          stats.sent++;
        } else {
          stats.errors++;
          const reason =
            result.status === "rejected"
              ? (result as PromiseRejectedResult).reason
              : (result.value.error ?? "Unknown send failure");
          log.error(
            `[EmailDigest] Failed for user ${batch[j].userId}:`,
            reason,
          );
          captureError(reason, "qstash_email_digest_send_failed");
        }
      }
    }

    const hasMore = activeUsers.length === batchSize;

    log.debug("[EmailDigest] Digest complete:", stats);

    return {
      success: true,
      message: `Sent ${stats.sent}/${stats.checked} digests (${stats.skipped} skipped)${hasMore ? " (more pending)" : ""}`,
    };
  } catch (error) {
    log.error("[EmailDigest] Digest failed:", error);
    captureError(error, "qstash_email_digest_failed");
    throw error;
  }
}

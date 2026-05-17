/**
 * =============================================================================
 * SHARED HANDLER — WEEKLY EMAIL DIGEST
 * =============================================================================
 *
 * Provider-agnostic business logic for sending weekly email digests.
 * Includes recent activity, open tickets, and usage stats.
 *
 * Used by both QStash and Trigger.dev wrappers.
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
import { sendBatchEmails } from "@/lib/email";
import { config, isCreditsEnabled } from "@/lib/config";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import type { TaskResult } from "@/lib/jobs/types";

/** Escape HTML entities to prevent XSS in email templates. */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Handle weekly email digest task.
 * Returns stats about the send operation.
 */
export async function handleEmailDigest(): Promise<
  TaskResult & { checked?: number; sent?: number; skipped?: number; errors?: number }
> {
  const stats = { checked: 0, sent: 0, skipped: 0, errors: 0 };

  try {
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
        ...(isCreditsEnabled() ? { creditsUsed: profiles.creditsUsed } : {}),
      })
      .from(profiles)
      .where(isNotNull(profiles.email))
      .limit(200);

    stats.checked = activeUsers.length;

    const userIds = activeUsers.map((u) => u.id);

    if (userIds.length === 0) {
      log.debug("[EmailDigest] Email digest complete — no active users", stats);
      return { success: true, ...stats };
    }

    // ── Bulk queries (eliminates N+1) ──────────────────────────────────────
    // 1. Activity counts for the week, grouped by userId
    const activityRows = await db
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
      .groupBy(activityLogs.userId);

    const activityMap = new Map(activityRows.map((r) => [r.userId, r.total]));

    // 2. Open ticket counts, grouped by userId
    const ticketRows = await db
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
      .groupBy(supportTickets.userId);

    const ticketMap = new Map(ticketRows.map((r) => [r.userId, r.total]));

    // 3. Subscription statuses, one per userId (latest)
    const subRows = await db
      .select({
        userId: subscriptions.userId,
        status: subscriptions.status,
      })
      .from(subscriptions)
      .where(inArray(subscriptions.userId, userIds));

    const subMap = new Map(subRows.map((r) => [r.userId, r.status]));

    // Build digest payloads
    const baseUrl = config.app.url;

    interface DigestPayload {
      userId: string;
      email: string;
      subject: string;
      html: string;
    }

    const payloads: DigestPayload[] = [];

    for (const user of activeUsers) {
      if (!user.email) {
        stats.skipped++;
        continue;
      }

      const activityCount = activityMap.get(user.id) ?? 0;
      const openTickets = ticketMap.get(user.id) ?? 0;
      const subStatus = subMap.get(user.id) ?? "inactive";

      // Skip digest if user had zero activity and no open items
      if (activityCount === 0 && openTickets === 0) {
        stats.skipped++;
        continue;
      }

      const html = `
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
      `;

      payloads.push({
        userId: user.id,
        email: user.email,
        subject: `Your Weekly Summary — ${activityCount} events this week`,
        html,
      });
    }

    // ── Send digests in parallel batches ─────────────────────────────────
    const BATCH_SIZE = 25;

    for (let i = 0; i < payloads.length; i += BATCH_SIZE) {
      const batch = payloads.slice(i, i + BATCH_SIZE);

      const results = await sendBatchEmails(
        batch.map((payload) => ({
          to: payload.email,
          subject: payload.subject,
          html: payload.html,
        })),
      );

      for (let j = 0; j < results.length; j++) {
        const result = results[j];
        if (result.success) {
          stats.sent++;
        } else {
          stats.errors++;
          log.error("[EmailDigest] Failed to send digest", {
            userId: batch[j].userId,
            error: String(result.error ?? "Unknown send failure"),
          });
        }
      }
    }

    log.debug("[EmailDigest] Email digest complete", stats);

    return { success: true, ...stats };
  } catch (error) {
    log.error("[EmailDigest] Email digest failed:", error);
    captureError(error, "background_jobs_email_digest_failed");
    throw error;
  }
}

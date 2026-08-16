"use server";

import { log } from "@/lib/system/logger";

/**
 * Admin — Security Dashboard
 * Server actions for security monitoring and event analysis.
 *
 * @see lib/db/schema/security.ts authEvents table
 * @see lib/db/schema/webhooks.ts webhookLogs table
 */

import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { authEvents } from "@/lib/db/schema/security";
import { webhookLogs } from "@/lib/db/schema/webhooks";
import { eq, and, gte, lt, desc, count, inArray } from "drizzle-orm";
import type { ActionResult } from "@/lib/types/action-result";
import { requireAdmin } from "./_shared";

// =============================================================================
// TYPES
// =============================================================================

/** Aggregated metric with delta comparison. */
interface SecurityStat {
  /** Current count for the period */
  current: number;
  /** Percentage change vs previous period (positive = increase) */
  delta: number;
}

/** Dashboard stat card data. */
interface SecurityOverview {
  failedLogins: SecurityStat;
  bruteForce: SecurityStat;
  rateLimitViolations: SecurityStat;
  mfaChanges: SecurityStat;
  webhookFailures: SecurityStat;
}

/** Valid time range filter values. */
type TimeRange = "24h" | "7d" | "30d";

/** Single security event row for the events table. */
interface SecurityEvent {
  id: string;
  eventType: string;
  severity: string;
  email: string | null;
  ipAddress: string | null;
  metadata: string | null;
  createdAt: Date | null;
}

// =============================================================================
// HELPERS
// =============================================================================

/** Converts TimeRange to milliseconds. */
function timeRangeToMs(timeRange: TimeRange): number {
  const hours = timeRange === "24h" ? 24 : timeRange === "7d" ? 168 : 720;
  return hours * 60 * 60 * 1000;
}

/**
 * Counts authEvents matching the given event types within a date range.
 * Leverages the composite index `auth_events_event_type_created_at_idx`.
 */
async function countAuthEvents(
  eventTypes: string[],
  start: Date,
  end: Date,
): Promise<number> {
  const [result] = await db
    .select({ value: count() })
    .from(authEvents)
    .where(
      and(
        inArray(authEvents.eventType, eventTypes),
        gte(authEvents.createdAt, start),
        lt(authEvents.createdAt, end),
      ),
    );
  return result?.value ?? 0;
}

/**
 * Calculates percentage delta between current and previous period.
 * Returns 0 when previous is 0 to avoid division by zero.
 */
function calcDelta(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

// =============================================================================
// SERVER ACTIONS
// =============================================================================

/**
 * Fetches aggregated security metrics for the dashboard stat cards.
 *
 * Queries 5 metrics with current vs previous period comparison:
 * - Failed logins (authEvents: login_failed)
 * - Brute force / bans (authEvents: ip_banned, account_locked)
 * - Rate limit violations (authEvents: rate_limit_exceeded)
 * - MFA changes (authEvents: mfa_enrolled, mfa_disabled)
 * - Webhook failures (webhookLogs: status = 'failed')
 *
 * Uses composite index `auth_events_event_type_created_at_idx` for
 * efficient time-filtered aggregation.
 *
 * @param timeRange - Period to aggregate ("24h" | "7d" | "30d")
 * @returns ActionResult with SecurityOverview or error
 */
export async function getSecurityOverview(
  timeRange: TimeRange = "24h",
): Promise<ActionResult<SecurityOverview>> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return { success: false, error: adminCheck.error };
    }

    // Calculate time boundaries for current and previous periods
    const rangeMs = timeRangeToMs(timeRange);
    const now = new Date();
    const currentStart = new Date(now.getTime() - rangeMs);
    const previousStart = new Date(now.getTime() - rangeMs * 2);

    // Define event type groups per metric
    const metrics = {
      failedLogins: ["login_failed"],
      bruteForce: ["ip_banned", "account_locked"],
      rateLimitViolations: ["rate_limit_exceeded"],
      mfaChanges: ["mfa_enrolled", "mfa_disabled"],
    } as const;

    // Run all auth event counts in parallel (current + previous per metric)
    const [
      failedLoginsCurrent,
      failedLoginsPrevious,
      bruteForceCurrent,
      bruteForcePrevious,
      rateLimitCurrent,
      rateLimitPrevious,
      mfaCurrent,
      mfaPrevious,
      webhookFailuresCurrent,
      webhookFailuresPrevious,
    ] = await Promise.all([
      // Failed logins
      countAuthEvents([...metrics.failedLogins], currentStart, now),
      countAuthEvents([...metrics.failedLogins], previousStart, currentStart),
      // Brute force
      countAuthEvents([...metrics.bruteForce], currentStart, now),
      countAuthEvents([...metrics.bruteForce], previousStart, currentStart),
      // Rate limits
      countAuthEvents([...metrics.rateLimitViolations], currentStart, now),
      countAuthEvents(
        [...metrics.rateLimitViolations],
        previousStart,
        currentStart,
      ),
      // MFA changes
      countAuthEvents([...metrics.mfaChanges], currentStart, now),
      countAuthEvents([...metrics.mfaChanges], previousStart, currentStart),
      // Webhook failures — current period
      db
        .select({ value: count() })
        .from(webhookLogs)
        .where(
          and(
            eq(webhookLogs.status, "failed"),
            gte(webhookLogs.createdAt, currentStart),
            lt(webhookLogs.createdAt, now),
          ),
        )
        .then(([r]) => r?.value ?? 0),
      // Webhook failures — previous period
      db
        .select({ value: count() })
        .from(webhookLogs)
        .where(
          and(
            eq(webhookLogs.status, "failed"),
            gte(webhookLogs.createdAt, previousStart),
            lt(webhookLogs.createdAt, currentStart),
          ),
        )
        .then(([r]) => r?.value ?? 0),
    ]);

    return {
      success: true,
      data: {
        failedLogins: {
          current: failedLoginsCurrent,
          delta: calcDelta(failedLoginsCurrent, failedLoginsPrevious),
        },
        bruteForce: {
          current: bruteForceCurrent,
          delta: calcDelta(bruteForceCurrent, bruteForcePrevious),
        },
        rateLimitViolations: {
          current: rateLimitCurrent,
          delta: calcDelta(rateLimitCurrent, rateLimitPrevious),
        },
        mfaChanges: {
          current: mfaCurrent,
          delta: calcDelta(mfaCurrent, mfaPrevious),
        },
        webhookFailures: {
          current: webhookFailuresCurrent,
          delta: calcDelta(webhookFailuresCurrent, webhookFailuresPrevious),
        },
      },
    };
  } catch (error) {
    log.error("[getSecurityOverview] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchSecurityOverviewError") };
  }
}

/**
 * Fetches paginated security events for the events table.
 *
 * Selects only required columns — no SELECT *.
 * Hard cap at 100 rows per page to prevent abuse.
 * Returns total count for "Load More" UI.
 *
 * @param options.limit - Page size (max 100, default 20)
 * @param options.offset - Cursor offset for pagination
 * @param options.eventType - Optional filter by event type
 * @param options.timeRange - Period filter (default "24h")
 * @returns ActionResult with SecurityEvent[] + total count
 */
export async function getSecurityEvents(options: {
  limit?: number;
  offset?: number;
  eventType?: string;
  timeRange?: TimeRange;
}): Promise<ActionResult<{ events: SecurityEvent[]; total: number }>> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return { success: false, error: adminCheck.error };
    }

    const limit = Math.min(options.limit ?? 20, 100);
    const offset = options.offset ?? 0;
    const timeRange = options.timeRange ?? "24h";
    const rangeMs = timeRangeToMs(timeRange);
    const start = new Date(Date.now() - rangeMs);

    // Build where conditions
    const conditions = [gte(authEvents.createdAt, start)];
    if (options.eventType) {
      conditions.push(eq(authEvents.eventType, options.eventType));
    }
    const whereClause = and(...conditions);

    // Run data + count queries in parallel
    const [events, [countResult]] = await Promise.all([
      db
        .select({
          id: authEvents.id,
          eventType: authEvents.eventType,
          severity: authEvents.severity,
          email: authEvents.email,
          ipAddress: authEvents.ipAddress,
          metadata: authEvents.metadata,
          createdAt: authEvents.createdAt,
        })
        .from(authEvents)
        .where(whereClause)
        .orderBy(desc(authEvents.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ value: count() }).from(authEvents).where(whereClause),
    ]);

    return {
      success: true,
      data: {
        events,
        total: countResult?.value ?? 0,
      },
    };
  } catch (error) {
    log.error("[getSecurityEvents] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchSecurityEventsError") };
  }
}

/**
 * =============================================================================
 * ANALYTICS: OVERVIEW STATS API
 * =============================================================================
 *
 * Returns aggregated metrics for the dashboard overview cards.
 * Computes stats from invoices, activity_logs, and subscriptions tables.
 *
 * @returns {MetricCard[]} Array of metric cards with values and trends
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { invoices, activityLogs } from "@/lib/db/schema";
import { and, eq, gte, sql, count } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for analytics overview.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    // Time ranges
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Fetch current period metrics
    const [currentRevenue, previousRevenue] = await Promise.all([
      // Current 30 days revenue
      db
        .select({ total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)` })
        .from(invoices)
        .where(
          and(
            eq(invoices.userId, user.id),
            gte(invoices.createdAt, thirtyDaysAgo),
          ),
        ),
      // Previous 30 days revenue
      db
        .select({ total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)` })
        .from(invoices)
        .where(
          and(
            eq(invoices.userId, user.id),
            gte(invoices.createdAt, sixtyDaysAgo),
            sql`${invoices.createdAt} < ${thirtyDaysAgo}`,
          ),
        ),
    ]);

    // Activity counts
    const [currentActivity, previousActivity] = await Promise.all([
      db
        .select({ count: count() })
        .from(activityLogs)
        .where(
          and(
            eq(activityLogs.userId, user.id),
            gte(activityLogs.createdAt, thirtyDaysAgo),
          ),
        ),
      db
        .select({ count: count() })
        .from(activityLogs)
        .where(
          and(
            eq(activityLogs.userId, user.id),
            gte(activityLogs.createdAt, sixtyDaysAgo),
            sql`${activityLogs.createdAt} < ${thirtyDaysAgo}`,
          ),
        ),
    ]);

    // Invoice counts
    const [currentInvoices, previousInvoices] = await Promise.all([
      db
        .select({ count: count() })
        .from(invoices)
        .where(
          and(
            eq(invoices.userId, user.id),
            gte(invoices.createdAt, thirtyDaysAgo),
          ),
        ),
      db
        .select({ count: count() })
        .from(invoices)
        .where(
          and(
            eq(invoices.userId, user.id),
            gte(invoices.createdAt, sixtyDaysAgo),
            sql`${invoices.createdAt} < ${thirtyDaysAgo}`,
          ),
        ),
    ]);

    // Calculate trends
    const calculateTrend = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const revenueValue = Number(currentRevenue[0]?.total || 0);
    const prevRevenueValue = Number(previousRevenue[0]?.total || 0);
    const activityValue = currentActivity[0]?.count || 0;
    const prevActivityValue = previousActivity[0]?.count || 0;
    const invoiceCount = currentInvoices[0]?.count || 0;
    const prevInvoiceCount = previousInvoices[0]?.count || 0;

    const metrics = [
      {
        title: "Revenue",
        value: `$${revenueValue.toLocaleString()}`,
        change: `${calculateTrend(revenueValue, prevRevenueValue).toFixed(1)}%`,
        trend: revenueValue >= prevRevenueValue ? "up" : "down",
        icon: "DollarSign",
        chartColor: "#4F46E5",
      },
      {
        title: "Activity",
        value: activityValue.toLocaleString(),
        change: `${calculateTrend(activityValue, prevActivityValue).toFixed(1)}%`,
        trend: activityValue >= prevActivityValue ? "up" : "down",
        icon: "Activity",
        chartColor: "#10B981",
      },
      {
        title: "Transactions",
        value: invoiceCount.toLocaleString(),
        change: `${calculateTrend(invoiceCount, prevInvoiceCount).toFixed(1)}%`,
        trend: invoiceCount >= prevInvoiceCount ? "up" : "down",
        icon: "CreditCard",
        chartColor: "#3B82F6",
      },
      {
        title: "Avg. Order",
        value: `$${invoiceCount > 0 ? (revenueValue / invoiceCount).toFixed(0) : "0"}`,
        change: "+0%",
        trend: "up",
        icon: "ShoppingBag",
        chartColor: "#F59E0B",
      },
    ];

    return NextResponse.json({ metrics });
  } catch (error) {
    log.error("[Analytics Overview] Error:", error);
    captureError(error, "analytics_overview_fetch_failed");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

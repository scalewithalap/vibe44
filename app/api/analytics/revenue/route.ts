/**
 * =============================================================================
 * ANALYTICS: REVENUE CHART API
 * =============================================================================
 *
 * Returns revenue data for the revenue line/area chart.
 * Aggregates from invoices table grouped by date.
 *
 * @returns {RevenueData} Revenue stats and chart data
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { invoices } from "@/lib/db/schema";
import { and, eq, gte, sql } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for analytics revenue.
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

    // Get daily revenue for chart
    const dailyRevenue = await db
      .select({
        date: sql<string>`TO_CHAR(${invoices.createdAt}, 'Mon DD')`,
        total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)`,
      })
      .from(invoices)
      .where(
        and(
          eq(invoices.userId, user.id),
          gte(invoices.createdAt, thirtyDaysAgo),
        ),
      )
      .groupBy(sql`TO_CHAR(${invoices.createdAt}, 'Mon DD')`)
      .orderBy(sql`MIN(${invoices.createdAt})`);

    // Get totals
    const [currentTotal, previousTotal] = await Promise.all([
      db
        .select({ total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)` })
        .from(invoices)
        .where(
          and(
            eq(invoices.userId, user.id),
            gte(invoices.createdAt, thirtyDaysAgo),
          ),
        ),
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

    const current = Number(currentTotal[0]?.total || 0);
    const previous = Number(previousTotal[0]?.total || 0);
    const change =
      previous > 0
        ? ((current - previous) / previous) * 100
        : current > 0
          ? 100
          : 0;

    // Format chart data
    const chartData = dailyRevenue.map((d) => ({
      name: d.date,
      total: Number(d.total),
    }));

    return NextResponse.json({
      total: current,
      formattedTotal: formatCurrency(current),
      change: change.toFixed(1),
      trend: change >= 0 ? "up" : "down",
      data: chartData,
    });
  } catch (error) {
    log.error("[Analytics Revenue] Error:", error);
    captureError(error, "analytics_revenue_fetch_failed");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`;
  }
  return `$${value.toFixed(0)}`;
}

/**
 * =============================================================================
 * ANALYTICS: ACTIVITY CHART API
 * =============================================================================
 *
 * Returns daily activity counts for the activity bar chart.
 * Aggregates from activity_logs table grouped by day of week.
 *
 * @returns {ActivityData[]} Array of daily activity counts
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { activityLogs } from "@/lib/db/schema";
import { and, eq, gte, sql } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for analytics activity.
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

    // Get activity for last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const dailyActivity = await db
      .select({
        dayOfWeek: sql<number>`EXTRACT(DOW FROM ${activityLogs.createdAt})`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(activityLogs)
      .where(
        and(
          eq(activityLogs.userId, user.id),
          gte(activityLogs.createdAt, sevenDaysAgo),
        ),
      )
      .groupBy(sql`EXTRACT(DOW FROM ${activityLogs.createdAt})`);

    // Map to day names and fill in zeros
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const activityMap = new Map(
      dailyActivity.map((d) => [d.dayOfWeek, d.count]),
    );

    const chartData = dayNames.map((name, index) => ({
      name,
      total: activityMap.get(index) || 0,
    }));

    return NextResponse.json({ data: chartData });
  } catch (error) {
    log.error("[Analytics Activity] Error:", error);
    captureError(error, "analytics_activity_fetch_failed");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

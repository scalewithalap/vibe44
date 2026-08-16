/**
 * =============================================================================
 * STATS
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles, projects, subscriptions } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * =============================================================================
 * DASHBOARD STATS API
 * =============================================================================
 *
 * Aggregates statistics for the user dashboard, including project counts,
 * subscription status, and activity metrics.
 *
 * GET /api/dashboard/stats
 * =============================================================================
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

    // Execute independent queries in parallel for reduced latency
    const [projectCountResult, subscriptionResult, profileResult] =
      await Promise.all([
        // Get project count
        db
          .select({ count: count() })
          .from(projects)
          .where(eq(projects.userId, user.id)),

        // Get subscription status
        db
          .select({
            status: subscriptions.status,
            currentPeriodEnd: subscriptions.currentPeriodEnd,
          })
          .from(subscriptions)
          .where(eq(subscriptions.userId, user.id))
          .limit(1),

        // Get profile (select only dashboard-relevant fields)
        db
          .select({
            fullName: profiles.fullName,
            avatarUrl: profiles.avatarUrl,
            role: profiles.role,
            subscriptionTier: profiles.subscriptionTier,
          })
          .from(profiles)
          .where(eq(profiles.id, user.id)),
      ]);

    const [projectCount] = projectCountResult;
    const [subscription] = subscriptionResult;
    const [profile] = profileResult;

    return NextResponse.json({
      projectCount: projectCount?.count || 0,
      subscription: subscription || null,
      profile: profile || null,
    });
  } catch (error) {
    log.error("Dashboard stats error:", error);
    captureError(error, "get_dashboard_stats");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

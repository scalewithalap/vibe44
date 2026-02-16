/**
 * =============================================================================
 * STATS
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles, projects, subscriptions } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";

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
export async function GET() {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

        // Get profile
        db.select().from(profiles).where(eq(profiles.id, user.id)),
      ]);

    const [projectCount] = projectCountResult;
    const [subscription] = subscriptionResult;
    const [profile] = profileResult;

    // Mock chart data (in production, aggregate from real data)
    const chartData = [
      { name: "Jan", total: Math.floor(Math.random() * 5000) + 1000 },
      { name: "Feb", total: Math.floor(Math.random() * 5000) + 1000 },
      { name: "Mar", total: Math.floor(Math.random() * 5000) + 1000 },
      { name: "Apr", total: Math.floor(Math.random() * 5000) + 1000 },
      { name: "May", total: Math.floor(Math.random() * 5000) + 1000 },
      { name: "Jun", total: Math.floor(Math.random() * 5000) + 1000 },
    ];

    return NextResponse.json({
      projectCount: projectCount?.count || 0,
      subscription: subscription || null,
      profile: profile || null,
      chartData,
      // Add more mock stats
      stats: {
        totalRevenue: 45231.89,
        subscriptions: 2350,
        sales: 12234,
        activeNow: 573,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 },
    );
  }
}

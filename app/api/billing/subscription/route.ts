/**
 * =============================================================================
 * SUBSCRIPTION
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
import { profiles, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * =============================================================================
 * BILLING SUBSCRIPTION API
 * =============================================================================
 *
 * Retrieves the current user's subscription details, including tier, status,
 * and period end date.
 *
 * GET /api/billing/subscription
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

    // Get only the fields we need (avoid over-fetching)
    const [profile] = await db
      .select({
        subscriptionTier: profiles.subscriptionTier,
        subscriptionStatus: profiles.subscriptionStatus,
        customerId: profiles.customerId,
        subscriptionId: profiles.subscriptionId,
      })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Get detailed subscription if exists
    let subscription = null;
    if (profile.subscriptionId) {
      const [sub] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, profile.subscriptionId));
      subscription = sub || null;
    }

    return NextResponse.json({
      tier: profile.subscriptionTier || "free",
      status: profile.subscriptionStatus,
      customerId: profile.customerId,
      subscription,
    });
  } catch (error) {
    console.error("Subscription GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch subscription" },
      { status: 500 },
    );
  }
}

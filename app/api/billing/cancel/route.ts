/**
 * =============================================================================
 * CANCEL
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { getPaymentProvider } from "@/lib/payments";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

/**
 * =============================================================================
 * BILLING CANCEL SUBSCRIPTION API
 * =============================================================================
 *
 * Cancels a user's subscription at the end of the current billing period.
 *
 * POST /api/billing/cancel
 * =============================================================================
 */
export async function POST() {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's subscription ID
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile?.subscriptionId) {
      return NextResponse.json(
        { error: "No active subscription" },
        { status: 404 },
      );
    }

    const provider = await getPaymentProvider();

    // Cancel at period end (not immediately)
    await provider.cancelSubscription(profile.subscriptionId, false);

    // Log activity
    await logActivity({
      userId: user.id,
      action: "subscription_cancelled",
      description: "Subscription cancelled (at period end)",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cancel subscription error:", error);
    return NextResponse.json(
      { error: "Failed to cancel subscription" },
      { status: 500 },
    );
  }
}

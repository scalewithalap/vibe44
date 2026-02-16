/**
 * =============================================================================
 * PORTAL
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

/**
 * =============================================================================
 * BILLING CUSTOMER PORTAL API
 * =============================================================================
 *
 * Creates a session for the payment provider's customer portal
 * where users can manage their subscription and payment methods.
 *
 * POST /api/billing/portal
 * =============================================================================
 */
export async function POST(request: Request) {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's customer ID
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile?.customerId) {
      return NextResponse.json(
        {
          error: "No subscription found",
          code: "NO_SUBSCRIPTION",
          message:
            "You need to subscribe to a plan before accessing the billing portal.",
        },
        { status: 400 },
      );
    }

    const { returnUrl } = await request.json();
    const provider = await getPaymentProvider();

    const result = await provider.createBillingPortalSession(
      profile.customerId,
      returnUrl || `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`,
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to create portal" },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: result.portalUrl });
  } catch (error) {
    console.error("Billing portal error:", error);
    return NextResponse.json(
      { error: "Failed to create billing portal" },
      { status: 500 },
    );
  }
}

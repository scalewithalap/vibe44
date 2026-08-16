/**
 * =============================================================================
 * CANCEL
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { getPaymentProvider } from "@/lib/payments";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";

export const dynamic = "force-dynamic";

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
export async function POST(request: NextRequest) {
  const tBilling = await getTranslations("Billing.serverActions");

  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: tBilling("unauthorized") },
        { status: 401 },
      );
    }

    const effectiveUserId = await getEffectiveUserId(user.id);

    // Get user's subscription ID
    const [profile] = await db
      .select({ subscriptionId: profiles.subscriptionId })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile?.subscriptionId) {
      return NextResponse.json(
        { error: tBilling("noActiveSubscription") },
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
      description:
        user.id === effectiveUserId
          ? "Subscription cancelled (at period end)"
          : `Subscription cancelled (at period end) while impersonating ${effectiveUserId}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "subscription_cancelled",
        description: "Subscription cancelled by administrator",
        metadata: { adminUserId: user.id },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("Cancel subscription error:", error);
    captureError(error, "billing_subscription_cancel_failed");
    return NextResponse.json(
      { error: tBilling("subscriptionCancelError") },
      { status: 500 },
    );
  }
}

/**
 * =============================================================================
 * SUBSCRIPTION
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { getDefaultTierId } from "@/lib/config/pricing";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";

export const dynamic = "force-dynamic";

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
export async function GET(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tBilling = await getTranslations("Billing.serverActions");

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

    // Get only the fields we need (avoid over-fetching)
    const [profile] = await db
      .select({
        subscriptionTier: profiles.subscriptionTier,
        subscriptionStatus: profiles.subscriptionStatus,
        customerId: profiles.customerId,
        subscriptionId: profiles.subscriptionId,
      })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile) {
      return NextResponse.json(
        { error: tBilling("profileNotFound") },
        { status: 404 },
      );
    }

    // Get detailed subscription if exists
    let subscription = null;
    if (profile.subscriptionId) {
      const [sub] = await db
        .select({
          id: subscriptions.id,
          userId: subscriptions.userId,
          provider: subscriptions.provider,
          providerSubscriptionId: subscriptions.providerSubscriptionId,
          providerCustomerId: subscriptions.providerCustomerId,
          status: subscriptions.status,
          priceId: subscriptions.priceId,
          currentPeriodStart: subscriptions.currentPeriodStart,
          currentPeriodEnd: subscriptions.currentPeriodEnd,
          cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
          trialStart: subscriptions.trialStart,
          trialEnd: subscriptions.trialEnd,
          createdAt: subscriptions.createdAt,
          updatedAt: subscriptions.updatedAt,
        })
        .from(subscriptions)
        .where(
          eq(subscriptions.providerSubscriptionId, profile.subscriptionId),
        );
      subscription = sub || null;
    }

    return NextResponse.json({
      tier: profile.subscriptionTier || getDefaultTierId(),
      status: profile.subscriptionStatus,
      customerId: profile.customerId,
      subscription,
    });
  } catch (error) {
    log.error("Subscription GET error:", error);
    captureError(error, "get_subscription");
    return NextResponse.json(
      { error: "Failed to fetch subscription" }, // Fallback to avoid exposing explicit error key failure? tBilling("billingDataFetchError")
      { status: 500 },
    );
  }
}

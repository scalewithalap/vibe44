/**
 * =============================================================================
 * PORTAL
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
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { config } from "@/lib/config";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

export const dynamic = "force-dynamic";

const portalSchema = z.object({
  returnUrl: z.url().optional(),
});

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
export async function POST(request: NextRequest) {
  try {
    const tBilling = await getTranslations("Billing.serverActions");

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

    // Get user's customer ID
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile?.customerId) {
      return NextResponse.json(
        {
          error: tBilling("noActiveSubscription"),
          code: "NO_SUBSCRIPTION",
          message: tBilling("noSubscriptionMessage"),
        },
        { status: 400 },
      );
    }

    const body = await request.json();
    const parsed = portalSchema.safeParse(body);
    const returnUrl = parsed.success ? parsed.data.returnUrl : undefined;
    const provider = await getPaymentProvider();

    const result = await provider.createBillingPortalSession(
      profile.customerId,
      returnUrl || `${config.app.url}/dashboard/settings`,
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || tBilling("portalError") },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: result.portalUrl });
  } catch (error) {
    log.error("Billing portal error:", error);
    captureError(error, "billing_portal_creation_failed");
    return NextResponse.json(
      { error: "Failed to create billing portal" },
      { status: 500 },
    );
  }
}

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
import { buildSameOriginUrl } from "@/lib/security/redirects";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";

export const dynamic = "force-dynamic";

const portalSchema = z.object({
  returnUrl: z.url().optional(),
});

const PORTAL_RETURN_PATHS = [
  "/dashboard/billing",
  "/dashboard/settings",
  "/dashboard/organization/settings",
] as const;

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

    const effectiveUserId = await getEffectiveUserId(user.id);

    // Get user's customer ID
    const [profile] = await db
      .select({ customerId: profiles.customerId })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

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
    if (!parsed.success) {
      return NextResponse.json(
        { error: tBilling("invalidInput") },
        { status: 400 },
      );
    }
    const returnUrl = buildSameOriginUrl(parsed.data.returnUrl, {
      baseUrl: config.app.url,
      fallbackPath: "/dashboard/settings",
      allowedPathPrefixes: PORTAL_RETURN_PATHS,
    });

    if (!returnUrl) {
      return NextResponse.json(
        { error: tBilling("invalidInput") },
        { status: 400 },
      );
    }
    const provider = await getPaymentProvider();

    const result = await provider.createBillingPortalSession(
      profile.customerId,
      returnUrl,
    );

    if (!result.success) {
      return NextResponse.json(
        { error: tBilling("portalError") },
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

/**
 * =============================================================================
 * CHECKOUT SESSION API
 * =============================================================================
 *
 * Creates checkout sessions for both subscriptions and one-time payments.
 * Supports all configured payment providers (Stripe, Polar, LemonSqueezy).
 *
 * POST /api/billing/checkout
 * Body: { tierId, interval, successUrl?, cancelUrl? }
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import {
  getPriceId,
  type BillingInterval,
  config,
  getDefaultTierId,
  getTierZodEnum,
  isSubscriptionsEnabled,
  isLifetimePurchasesEnabled,
  isTrialEnabled,
} from "@/lib/config";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { buildSameOriginUrl } from "@/lib/security/redirects";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";

export const dynamic = "force-dynamic";

// Request validation schema
const checkoutSchema = z.object({
  tierId: z.enum(getTierZodEnum()),
  interval: z.enum(["month", "year", "one_time"]),
  successUrl: z.url().optional(),
  cancelUrl: z.url().optional(),
});

const CHECKOUT_SUCCESS_PATHS = ["/checkout/success"] as const;
const CHECKOUT_CANCEL_PATHS = ["/pricing"] as const;

/**
 * Handles POST requests for billing checkout.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    const tBilling = await getTranslations("Billing.serverActions");

    // Rate limit
    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    // 1. Authenticate user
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

    // 2. Parse and validate request body
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tBilling("invalidInput") },
        { status: 400 },
      );
    }

    const { tierId, interval, successUrl, cancelUrl } = parsed.data;

    // 3. Can't checkout for default/free tier
    const defaultTier = getDefaultTierId();
    if (tierId === defaultTier) {
      return NextResponse.json(
        { error: tBilling("freeTierCheckoutError") },
        { status: 400 },
      );
    }

    // 3b. Feature gate: subscriptions
    if (interval !== "one_time" && !isSubscriptionsEnabled()) {
      return NextResponse.json(
        { error: "Subscriptions are not enabled" },
        { status: 403 },
      );
    }

    // 3c. Feature gate: lifetime purchases
    if (interval === "one_time" && !isLifetimePurchasesEnabled()) {
      return NextResponse.json(
        { error: "Lifetime purchases are not enabled" },
        { status: 403 },
      );
    }

    // 4. Get user profile for existing customer ID
    const [profile] = await db
      .select({
        email: profiles.email,
        customerId: profiles.customerId,
      })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile) {
      return NextResponse.json(
        { error: tBilling("profileNotFound") },
        { status: 404 },
      );
    }

    // 5. Get the price ID for the selected tier and interval
    const providerType = getPaymentProviderType();
    const priceId = getPriceId(
      tierId,
      interval as BillingInterval,
      providerType,
    );

    if (!priceId) {
      return NextResponse.json(
        {
          error: tBilling("priceNotConfigured", {
            tier: tierId,
            interval: interval,
          }),
        },
        { status: 400 },
      );
    }

    // 6. Build success/cancel URLs
    const finalSuccessUrl = buildSameOriginUrl(successUrl, {
      baseUrl: config.app.url,
      fallbackPath: `/checkout/success?plan=${tierId}`,
      allowedPathPrefixes: CHECKOUT_SUCCESS_PATHS,
    });
    const finalCancelUrl = buildSameOriginUrl(cancelUrl, {
      baseUrl: config.app.url,
      fallbackPath: "/pricing?checkout=cancelled",
      allowedPathPrefixes: CHECKOUT_CANCEL_PATHS,
    });

    if (!finalSuccessUrl || !finalCancelUrl) {
      return NextResponse.json(
        { error: tBilling("invalidInput") },
        { status: 400 },
      );
    }

    // 7. Create checkout session
    const provider = await getPaymentProvider();
    const result = await provider.createCheckoutSession({
      priceId,
      userId: effectiveUserId,
      email: profile.email || user.email || "",
      successUrl: finalSuccessUrl,
      cancelUrl: finalCancelUrl,
      customerId: profile.customerId || undefined,
      // Trial: pass trialDays for subscription checkouts if trial is enabled
      ...(interval !== "one_time" && isTrialEnabled()
        ? { trialDays: config.trial.durationDays }
        : {}),
    });

    if (!result.success) {
      log.error("[Checkout] Failed:", result.error);
      captureError(new Error(result.error || "Checkout failed"), "billing_checkout_failed");
      return NextResponse.json(
        { error: tBilling("checkoutSessionError") },
        { status: 500 },
      );
    }

    // 8. Return checkout URL
    return NextResponse.json({
      checkoutUrl: result.checkoutUrl,
      sessionId: result.sessionId,
    });
  } catch (error) {
    log.error("[Checkout] Unexpected error:", error);
    captureError(error, "billing_checkout_unexpected_error");
    return NextResponse.json(
      { error: "Failed to create checkout session" }, // Fallback string if tBilling fails
      { status: 500 },
    );
  }
}

// Method not allowed for GET
/**
 * Handles GET requests for billing checkout.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}

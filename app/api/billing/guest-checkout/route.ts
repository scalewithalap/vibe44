/**
 * =============================================================================
 * GUEST CHECKOUT API
 * =============================================================================
 *
 * Creates a subscription checkout session for unauthenticated users.
 * New account provisioning is deferred to verified payment webhooks.
 *
 * POST /api/billing/guest-checkout
 * Body: { tierId, interval, email, fullName }
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import {
  getPriceId,
  type BillingInterval,
  config,
  getDefaultTierId,
  getTierIds,
} from "@/lib/config";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { buildSameOriginUrl } from "@/lib/security/redirects";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tBilling = await getTranslations("Billing.serverActions");
    const tForm = await getTranslations("Validations");

    const guestCheckoutSchema = z.object({
      tierId: z.enum(
        getTierIds().filter((id) => id !== getDefaultTierId()) as [
          string,
          ...string[],
        ],
      ),
      interval: z.enum(["month", "year"]),
      email: z.string().email(tForm("emailInvalid")),
      fullName: z.string().min(2, tForm("nameMin")),
    });

    const body = await request.json();
    const parsed = guestCheckoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: tBilling("invalidInput") }, { status: 400 });
    }

    const { tierId, interval, fullName } = parsed.data;
    const email = parsed.data.email.trim().toLowerCase();
    const baseUrl = config.app.url;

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
            interval,
          }),
        },
        { status: 400 },
      );
    }

    const CHECKOUT_SUCCESS_PATHS = ["/checkout/success"] as const;
    const CHECKOUT_CANCEL_PATHS = ["/pricing"] as const;
    const successUrl = buildSameOriginUrl(undefined, {
      baseUrl,
      fallbackPath: `/checkout/success?plan=${tierId}&guest=true`,
      allowedPathPrefixes: CHECKOUT_SUCCESS_PATHS,
    });
    const cancelUrl = buildSameOriginUrl(undefined, {
      baseUrl,
      fallbackPath: "/pricing?checkout=cancelled",
      allowedPathPrefixes: CHECKOUT_CANCEL_PATHS,
    });

    if (!successUrl || !cancelUrl) {
      return NextResponse.json({ error: tBilling("invalidInput") }, { status: 400 });
    }

    let referralId: string | undefined;
    try {
      const cookieStore = await cookies();
      referralId = cookieStore.get("referral_id")?.value;
    } catch {
      // Cookie read failure is non-critical.
    }

    const provider = await getPaymentProvider();
    const result = await provider.createCheckoutSession({
      priceId,
      email,
      successUrl,
      cancelUrl,
      mode: "subscription",
      referralId,
      metadata: {
        guestCheckout: "subscription",
        guestEmail: email,
        guestName: fullName,
        tierId,
        interval,
      },
    });

    if (!result.success || !result.checkoutUrl) {
      log.error("[GuestCheckout] Checkout session failed:", result.error);
      captureError(
        new Error(result.error || "Checkout session failed"),
        "guest_checkout_session_failed",
      );
      return NextResponse.json(
        { error: tBilling("checkoutSessionError") },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      checkoutUrl: result.checkoutUrl,
    });
  } catch (error) {
    log.error("[GuestCheckout] Unexpected error:", error);
    captureError(error, "guest_checkout_unexpected_error");

    const tBilling = await getTranslations("Billing.serverActions");
    return NextResponse.json(
      { error: tBilling("checkoutSessionError") },
      { status: 500 },
    );
  }
}

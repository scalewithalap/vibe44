/**
 * =============================================================================
 * PRODUCT CHECKOUT API
 * =============================================================================
 *
 * Creates checkout sessions for one-time digital product purchases.
 * Supports authenticated buyers and true guest buyers without pre-creating
 * confirmed Supabase users.
 *
 * POST /api/billing/product-checkout
 * Body: { productId: string, email?: string, fullName?: string }
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { z } from "zod";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { createClient } from "@/lib/auth/server";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import { config, getDigitalProduct, getProductPriceId } from "@/lib/config";
import { isDigitalProductsEnabled } from "@/lib/config/app";
import { logActivity } from "@/lib/activity";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { eq } from "drizzle-orm";
import { buildSameOriginUrl } from "@/lib/security/redirects";

export const dynamic = "force-dynamic";

const productCheckoutSchema = z.object({
  productId: z.string().min(1),
  email: z.string().email().optional(),
  fullName: z.string().min(2).optional(),
});

export async function POST(request: NextRequest) {
  const tErrors = await getTranslations("Common.serverErrors");
  try {
    if (!isDigitalProductsEnabled()) {
      return NextResponse.json(
        { error: tErrors("featureDisabled") },
        { status: 403 },
      );
    }

    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tBilling = await getTranslations("Billing.serverActions");
    const body = await request.json();
    const parsed = productCheckoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: tBilling("invalidInput") }, { status: 400 });
    }

    const { productId, fullName: guestName } = parsed.data;
    const guestEmail = parsed.data.email?.trim().toLowerCase();

    const product = getDigitalProduct(productId);
    if (!product || !product.isActive) {
      return NextResponse.json(
        { error: tErrors("productNotFound") },
        { status: 404 },
      );
    }

    let userId: string | undefined;
    let userEmail: string;
    let isGuest = false;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      userId = user.id;
      userEmail = user.email || "";
    } else if (guestEmail && guestName) {
      isGuest = true;
      userEmail = guestEmail;
    } else {
      return NextResponse.json(
        {
          error: tErrors("authRequiredGuest"),
        },
        { status: 401 },
      );
    }

    const providerType = getPaymentProviderType();
    const priceId = getProductPriceId(product, providerType);

    if (!priceId) {
      return NextResponse.json(
        { error: tErrors("productNotConfigured") },
        { status: 400 },
      );
    }

    const baseUrl = config.app.url;
    const CHECKOUT_SUCCESS_PATHS = ["/checkout/success"] as const;
    const CHECKOUT_CANCEL_PATHS = ["/pricing"] as const;
    const successUrl = buildSameOriginUrl(undefined, {
      baseUrl,
      fallbackPath: `/checkout/success?type=product&id=${productId}${isGuest ? "&guest=true" : ""}`,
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
      // Non-critical.
    }

    let customerId: string | undefined;
    if (userId) {
      const [profile] = await db
        .select({ customerId: profiles.customerId })
        .from(profiles)
        .where(eq(profiles.id, userId));
      customerId = profile?.customerId || undefined;
    }

    const provider = await getPaymentProvider();
    const result = await provider.createCheckoutSession({
      priceId,
      userId,
      email: userEmail,
      successUrl,
      cancelUrl,
      customerId,
      mode: "payment",
      referralId,
      metadata: {
        productId,
        email: userEmail,
        guestCheckout: "product",
        ...(guestEmail ? { guestEmail } : {}),
        ...(guestName ? { guestName } : {}),
      },
    });

    if (!result.success || !result.checkoutUrl) {
      log.error("[ProductCheckout] Checkout failed:", result.error);
      captureError(result.error, "product_checkout_session");
      return NextResponse.json(
        { error: tBilling("checkoutSessionError") },
        { status: 500 },
      );
    }

    if (userId) {
      await logActivity({
        userId,
        action: "product_checkout_initiated",
        description: `Product checkout for "${product.name}" ($${(product.priceInCents / 100).toFixed(2)})${isGuest ? " (guest)" : ""}`,
      });
    }

    return NextResponse.json({
      success: true,
      checkoutUrl: result.checkoutUrl,
    });
  } catch (error) {
    log.error("[ProductCheckout] Unexpected error:", error);
    captureError(error, "product_checkout_fatal");

    return NextResponse.json(
      { error: tErrors("unexpectedError") },
      { status: 500 },
    );
  }
}

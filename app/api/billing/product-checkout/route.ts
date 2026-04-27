/**
 * =============================================================================
 * PRODUCT CHECKOUT API
 * =============================================================================
 *
 * Creates checkout sessions for one-time digital product purchases.
 * Supports both authenticated and guest (unauthenticated) buyers.
 *
 * FLOW:
 * 1. Validate productId against DIGITAL_PRODUCTS config
 * 2. Authenticate user or create guest account
 * 3. Get provider-specific price ID for the product
 * 4. Create checkout session with mode: "payment"
 * 5. Return checkout URL for redirect
 *
 * POST /api/billing/product-checkout
 * Body: { productId: string, email?: string, fullName?: string }
 *
 * @see lib/config/products.ts for product definitions
 * @see lib/downloads/index.ts for post-purchase delivery
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { z } from "zod";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { createClient } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import { config, getDigitalProduct, getProductPriceId } from "@/lib/config";
import { isDigitalProductsEnabled } from "@/lib/config/app";
import { logActivity } from "@/lib/activity";
import { sendPasswordResetEmail } from "@/lib/email";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { eq } from "drizzle-orm";
import { buildSameOriginUrl } from "@/lib/security/redirects";

export const dynamic = "force-dynamic";

// =============================================================================
// VALIDATION
// =============================================================================

const productCheckoutSchema = z.object({
  productId: z.string().min(1),
  email: z.string().email().optional(),
  fullName: z.string().min(2).optional(),
});

// =============================================================================
// ROUTE HANDLER
// =============================================================================

/**
 * Handles POST requests for digital product checkout.
 * Supports both authenticated users and guest checkout.
 */
export async function POST(request: NextRequest) {
  let createdUserId: string | null = null;
  const tErrors = await getTranslations("Common.serverErrors");
  try {
    // Feature flag check
    if (!isDigitalProductsEnabled()) {
      return NextResponse.json(
        { error: tErrors("featureDisabled") },
        { status: 403 },
      );
    }

    // Rate limit
    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tBilling = await getTranslations("Billing.serverActions");

    // 1. Parse and validate request body
    const body = await request.json();
    const parsed = productCheckoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: tBilling("invalidInput"),
        },
        { status: 400 },
      );
    }

    const { productId, email: guestEmail, fullName: guestName } = parsed.data;

    // 2. Validate product exists and is active
    const product = getDigitalProduct(productId);
    if (!product || !product.isActive) {
      return NextResponse.json(
        { error: tErrors("productNotFound") },
        { status: 404 },
      );
    }

    // 3. Determine user: authenticated or guest
    let userId: string;
    let userEmail: string;
    let isGuest = false;
    let isNewAccount = false;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      // Authenticated user
      userId = user.id;
      userEmail = user.email || "";
    } else if (guestEmail && guestName) {
      // Guest checkout — create or look up existing account
      isGuest = true;
      const supabaseAdmin = getSupabaseAdmin();

      const { data: newUser, error: createError } =
        await supabaseAdmin.auth.admin.createUser({
          email: guestEmail,
          email_confirm: true,
          user_metadata: { full_name: guestName },
        });

      if (createError) {
        // User already exists — look them up and proceed to checkout
        const isExistingUser =
          createError.message
            ?.toLowerCase()
            .includes("already been registered") ||
          createError.message?.toLowerCase().includes("already exists") ||
          createError.status === 422;

        if (isExistingUser) {
          // Look up existing user by email via profiles table (avoids pagination ceiling)
          const [existingProfile] = await db
            .select({ id: profiles.id })
            .from(profiles)
            .where(eq(profiles.email, guestEmail))
            .limit(1);
          const existingUser = existingProfile ?? null;

          if (existingUser) {
            userId = existingUser.id;
            userEmail = guestEmail;
          } else {
            // Edge case: user was reported as existing but can't be found
            log.error(
              "[ProductCheckout] User reported as existing but not found:",
              guestEmail,
            );
            captureError(
              new Error("User reported as existing but not found"),
              "product_checkout_guest_lookup",
            );
            return NextResponse.json(
              { error: tBilling("accountCreateError") },
              { status: 500 },
            );
          }
        } else {
          log.error("[ProductCheckout] Failed to create user:", createError);
          captureError(createError, "product_checkout_guest_create");
          return NextResponse.json(
            { error: tBilling("accountCreateError") },
            { status: 500 },
          );
        }
      } else if (newUser?.user) {
        // Brand-new user created successfully
        userId = newUser.user.id;
        userEmail = guestEmail;
        createdUserId = userId;
        isNewAccount = true;

        // Insert profile for new user
        try {
          await db.insert(profiles).values({
            id: userId,
            email: guestEmail,
            fullName: guestName,
            subscriptionTier: getDefaultTierId(),
            role: "user",
          });
        } catch {
          // Profile may exist via trigger
        }

        // Send password reset email only for brand-new accounts
        try {
          const baseUrl = config.app.url;
          const { data: linkData, error: linkError } =
            await supabaseAdmin.auth.admin.generateLink({
              type: "recovery",
              email: guestEmail,
              options: {
                redirectTo: `${baseUrl}/auth/callback?next=/reset-password`,
              },
            });

          if (!linkError && linkData?.properties?.action_link) {
            await sendPasswordResetEmail({
              to: guestEmail,
              name: guestName,
              resetUrl: linkData.properties.action_link,
              expiresInMinutes: 60,
            });
          }
        } catch {
          // Non-critical — user can still use "Forgot Password" flow
        }
      } else {
        return NextResponse.json(
          { error: tBilling("accountCreateError") },
          { status: 500 },
        );
      }
    } else {
      return NextResponse.json(
        {
          error: tErrors("authRequiredGuest"),
        },
        { status: 401 },
      );
    }

    // 4. Get provider-specific price ID
    const providerType = getPaymentProviderType();
    const priceId = getProductPriceId(product, providerType);

    if (!priceId) {
      return NextResponse.json(
        { error: tErrors("productNotConfigured") },
        { status: 400 },
      );
    }

    // 5. Build success/cancel URLs (same-origin enforced)
    const baseUrl = config.app.url;
    const CHECKOUT_SUCCESS_PATHS = ["/checkout/success"] as const;
    const CHECKOUT_CANCEL_PATHS = ["/pricing"] as const;
    const successUrl = buildSameOriginUrl(undefined, {
      baseUrl,
      fallbackPath: `/checkout/success?type=product&id=${productId}${isGuest ? "&guest=true" : ""}${isNewAccount ? "&new=true" : ""}`,
      allowedPathPrefixes: CHECKOUT_SUCCESS_PATHS,
    });
    const cancelUrl = buildSameOriginUrl(undefined, {
      baseUrl,
      fallbackPath: "/pricing?checkout=cancelled",
      allowedPathPrefixes: CHECKOUT_CANCEL_PATHS,
    });

    if (!successUrl || !cancelUrl) {
      return NextResponse.json(
        { error: tBilling("invalidInput") },
        { status: 400 },
      );
    }

    // 6. Read referral cookie
    let referralId: string | undefined;
    try {
      const cookieStore = await cookies();
      referralId = cookieStore.get("referral_id")?.value;
    } catch {
      // Non-critical
    }

    // 7. Get existing customer ID if authenticated
    let customerId: string | undefined;
    if (!isGuest) {
      const [profile] = await db
        .select({ customerId: profiles.customerId })
        .from(profiles)
        .where(eq(profiles.id, userId));
      customerId = profile?.customerId || undefined;
    }

    // 8. Create checkout session (one-time payment)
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

    // 9. Log activity
    await logActivity({
      userId,
      action: "product_checkout_initiated",
      description: `Product checkout for "${product.name}" ($${(product.priceInCents / 100).toFixed(2)})${isGuest ? " (guest)" : ""}`,
    });

    // 10. Return checkout URL
    return NextResponse.json({
      success: true,
      checkoutUrl: result.checkoutUrl,
    });
  } catch (error) {
    log.error("[ProductCheckout] Unexpected error:", error);
    captureError(error, "product_checkout_fatal");

    // Clean up orphaned auth user
    if (createdUserId) {
      try {
        const supabaseAdmin = getSupabaseAdmin();
        await supabaseAdmin.auth.admin.deleteUser(createdUserId);
      } catch {
        // Cleanup failure logged but not blocking
      }
    }

    return NextResponse.json(
      { error: tErrors("unexpectedError") },
      { status: 500 },
    );
  }
}

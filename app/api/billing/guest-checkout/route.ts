/**
 * =============================================================================
 * GUEST CHECKOUT API
 * =============================================================================
 *
 * Creates a checkout session for unauthenticated (guest) users.
 * Handles account provisioning and payment provider session creation.
 *
 * Flow:
 * 1. Validate input (email, name, tier, interval)
 * 2. Check if account already exists → reject if so
 * 3. Create user via Supabase Admin API (email auto-confirmed)
 * 4. Insert profile record in database
 * 5. Create checkout session with payment provider
 * 6. Return checkout URL for client-side redirect
 *
 * After payment completes, the webhook handler provisions the subscription.
 * The user receives a password reset email to set their credentials.
 *
 * POST /api/billing/guest-checkout
 * Body: { tierId, interval, email, fullName }
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import { profiles } from "@/lib/db/schema";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import {
  getPriceId,
  type BillingInterval,
  config,
  getDefaultTierId,
  getTierIds,
} from "@/lib/config";
import { logActivity } from "@/lib/activity";
import { sendPasswordResetEmail } from "@/lib/email";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { buildSameOriginUrl } from "@/lib/security/redirects";

export const dynamic = "force-dynamic";

// =============================================================================
// ROUTE HANDLER
// =============================================================================

/**
 * Handles POST requests for billing guest checkout.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  let createdUserId: string | null = null;
  try {
    // Rate limit to prevent mass account creation spam
    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tBilling = await getTranslations("Billing.serverActions");
    const tForm = await getTranslations("Validations");

    // Dynamic schema with localized messages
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

    // -------------------------------------------------------------------------
    // 1. Parse and validate request body
    // -------------------------------------------------------------------------
    const body = await request.json();
    const parsed = guestCheckoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: tBilling("invalidInput"),
        },
        { status: 400 },
      );
    }

    const { tierId, interval, email, fullName } = parsed.data;
    let userId: string;
    const baseUrl = config.app.url;

    // -------------------------------------------------------------------------
    // 2. Create user via Supabase Admin API (atomic — handles duplicates)
    // -------------------------------------------------------------------------
    const supabaseAdmin = getSupabaseAdmin();

    const { data: newUser, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        email_confirm: true, // Auto-confirm — payment serves as verification
        user_metadata: { full_name: fullName },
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
          .where(eq(profiles.email, email))
          .limit(1);
        const existingUser = existingProfile ?? null;

        if (existingUser) {
          userId = existingUser.id;
        } else {
          // Edge case: user was reported as existing but can't be found
          log.error(
            "[GuestCheckout] User reported as existing but not found:",
            email,
          );
          captureError(new Error("User reported as existing but not found"), "guest_checkout_user_missing");
          return NextResponse.json(
            { error: tBilling("accountCreateError") },
            { status: 500 },
          );
        }
      } else {
        log.error("[GuestCheckout] Failed to create user:", createError);
        captureError(createError, "guest_checkout_user_create_failed");
        return NextResponse.json(
          { error: tBilling("accountCreateError") },
          { status: 500 },
        );
      }
    } else if (newUser?.user) {
      // Brand-new user created successfully
      userId = newUser.user.id;
      createdUserId = userId;

      // Insert profile for new user
      try {
        await db.insert(profiles).values({
          id: userId,
          email,
          fullName,
          subscriptionTier: getDefaultTierId(),
          role: "user",
        });
      } catch (profileError) {
        // Profile may already exist if trigger created it — that's fine
        log.warn(
          "[GuestCheckout] Profile insert skipped (may already exist via trigger):",
          profileError,
        );
      }

      // Send password reset email only for brand-new accounts
      try {
        const { data: linkData, error: linkError } =
          await supabaseAdmin.auth.admin.generateLink({
            type: "recovery",
            email,
            options: {
              redirectTo: `${baseUrl}/auth/callback?next=/reset-password`,
            },
          });

        if (linkError || !linkData?.properties?.action_link) {
          log.warn(
            "[GuestCheckout] Failed to generate password reset link:",
            linkError,
          );
        } else {
          // Send via project email adapter (branded template)
          await sendPasswordResetEmail({
            to: email,
            name: fullName,
            resetUrl: linkData.properties.action_link,
            expiresInMinutes: 60,
          });
        }
      } catch (emailError) {
        // Non-critical — user can still use "Forgot Password" flow
        log.warn(
          "[GuestCheckout] Failed to send password reset email:",
          emailError,
        );
      }
    } else {
      return NextResponse.json(
        { error: tBilling("accountCreateError") },
        { status: 500 },
      );
    }

    // -------------------------------------------------------------------------
    // 5. Get price ID for the selected tier and interval
    // -------------------------------------------------------------------------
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

    // -------------------------------------------------------------------------
    // 6. Build success/cancel URLs (same-origin enforced)
    // -------------------------------------------------------------------------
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
      return NextResponse.json(
        { error: tBilling("invalidInput") },
        { status: 400 },
      );
    }

    // -------------------------------------------------------------------------
    // 7. Read referral cookie for affiliate tracking
    // -------------------------------------------------------------------------
    let referralId: string | undefined;
    try {
      const cookieStore = await cookies();
      referralId = cookieStore.get("referral_id")?.value;
    } catch {
      // Cookie read failure is non-critical
    }

    // -------------------------------------------------------------------------
    // 8. Create checkout session
    // -------------------------------------------------------------------------
    const provider = await getPaymentProvider();
    const result = await provider.createCheckoutSession({
      priceId,
      userId,
      email,
      successUrl,
      cancelUrl,
      mode: "subscription",
      referralId,
    });

    if (!result.success || !result.checkoutUrl) {
      log.error("[GuestCheckout] Checkout session failed:", result.error);
      captureError(new Error(result.error || "Checkout session failed"), "guest_checkout_session_failed");
      return NextResponse.json(
        { error: tBilling("checkoutSessionError") },
        { status: 500 },
      );
    }

    // -------------------------------------------------------------------------
    // 10. Log activity
    // -------------------------------------------------------------------------
    await logActivity({
      userId,
      action: "guest_checkout_initiated",
      description: `Guest checkout for ${tierId} plan (${interval})`,
    });

    // -------------------------------------------------------------------------
    // 11. Return checkout URL
    // -------------------------------------------------------------------------
    return NextResponse.json({
      success: true,
      checkoutUrl: result.checkoutUrl,
    });
  } catch (error) {
    log.error("[GuestCheckout] Unexpected error:", error);
    captureError(error, "guest_checkout_unexpected_error");

    // Clean up orphaned auth user if checkout failed after user creation
    if (createdUserId) {
      try {
        const supabaseAdmin = getSupabaseAdmin();
        await supabaseAdmin.auth.admin.deleteUser(createdUserId);
        log.warn(
          `[GuestCheckout] Cleaned up orphaned user: ${createdUserId}`,
        );
      } catch (cleanupError) {
        log.error(
          "[GuestCheckout] Failed to clean up orphaned user:",
          cleanupError,
        );
        captureError(cleanupError, "guest_checkout_cleanup_failed");
      }
    }

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 },
    );
  }
}

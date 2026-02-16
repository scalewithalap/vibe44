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
import { profiles } from "@/lib/db/schema";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import {
  getPriceId,
  type PricingTierId,
  type BillingInterval,
} from "@/lib/config";
import { logActivity } from "@/lib/activity";
import { sendPasswordResetEmail } from "@/lib/email";
import { cookies } from "next/headers";

// =============================================================================
// VALIDATION SCHEMA
// =============================================================================

const guestCheckoutSchema = z.object({
  tierId: z.enum(["starter", "pro"]),
  interval: z.enum(["month", "year"]),
  email: z.string().email("Invalid email address"),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
});

// =============================================================================
// ROUTE HANDLER
// =============================================================================

/**
 * Handles POST requests for billing guest checkout.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // -------------------------------------------------------------------------
    // 1. Parse and validate request body
    // -------------------------------------------------------------------------
    const body = await request.json();
    const parsed = guestCheckoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { tierId, interval, email, fullName } = parsed.data;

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
      // Supabase returns this message when the email is already registered
      if (
        createError.message
          ?.toLowerCase()
          .includes("already been registered") ||
        createError.message?.toLowerCase().includes("already exists") ||
        createError.status === 422
      ) {
        return NextResponse.json(
          {
            error:
              "An account with this email already exists. Please log in first.",
            code: "USER_EXISTS",
          },
          { status: 409 },
        );
      }

      console.error("[GuestCheckout] Failed to create user:", createError);
      return NextResponse.json(
        { error: "Failed to create account. Please try again." },
        { status: 500 },
      );
    }

    if (!newUser?.user) {
      return NextResponse.json(
        { error: "Failed to create account. Please try again." },
        { status: 500 },
      );
    }

    const userId = newUser.user.id;

    // -------------------------------------------------------------------------
    // 4. Insert profile record
    // -------------------------------------------------------------------------
    try {
      await db.insert(profiles).values({
        id: userId,
        email,
        fullName,
        subscriptionTier: "free",
        role: "user",
      });
    } catch (profileError) {
      // Profile may already exist if trigger created it — that's fine
      console.warn(
        "[GuestCheckout] Profile insert skipped (may already exist via trigger):",
        profileError,
      );
    }

    // -------------------------------------------------------------------------
    // 5. Get price ID for the selected tier and interval
    // -------------------------------------------------------------------------
    const providerType = getPaymentProviderType();
    const priceId = getPriceId(
      tierId as PricingTierId,
      interval as BillingInterval,
      providerType,
    );

    if (!priceId) {
      return NextResponse.json(
        {
          error: `Price not configured for ${tierId} ${interval} on ${providerType}`,
        },
        { status: 400 },
      );
    }

    // -------------------------------------------------------------------------
    // 6. Build success/cancel URLs
    // -------------------------------------------------------------------------
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    const successUrl = `${baseUrl}/checkout/success?plan=${tierId}&guest=true`;
    const cancelUrl = `${baseUrl}/pricing?checkout=cancelled`;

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
      return NextResponse.json(
        { error: result.error || "Failed to create checkout session" },
        { status: 500 },
      );
    }

    // -------------------------------------------------------------------------
    // 9. Send password reset email (so guest can set password later)
    // -------------------------------------------------------------------------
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
        console.warn(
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
      console.warn(
        "[GuestCheckout] Failed to send password reset email:",
        emailError,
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
    console.error("[GuestCheckout] Unexpected error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 },
    );
  }
}

/**
 * =============================================================================
 * EMAIL CONFIRMATION ROUTE
 * =============================================================================
 *
 * Handles server-side OTP verification for email confirmation.
 * This route exists to prevent email prefetchers from consuming OTP tokens.
 *
 * Flow:
 * 1. User signs up → receives email with link to /auth/confirm?token_hash=...&type=signup
 * 2. User clicks link → intermediate page loads (prefetchers stop here)
 * 3. User clicks "Confirm" button → POST to this route
 * 4. This route verifies the OTP server-side and logs the email_verified activity
 * 5. On success, returns redirect URL to /verified
 *
 * @see app/(auth)/confirm-email/page.tsx for the intermediate UI page
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { logActivity } from "@/lib/activity";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { config } from "@/lib/config/app";
import type { EmailOtpType } from "@supabase/supabase-js";

/**
 * G E T — Redirect email links to the intermediate confirmation page.
 *
 * Email clients send users here via GET. Instead of verifying immediately
 * (which scanners would also trigger), we redirect to the /confirm-email
 * page where the user must manually click "Confirm Email".
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash") ?? "";
  const type = searchParams.get("type") ?? "";

  const destination = new URL("/confirm-email", request.url);
  if (tokenHash) destination.searchParams.set("token_hash", tokenHash);
  if (type) destination.searchParams.set("type", type);

  return NextResponse.redirect(destination, 307);
}

/**
 * P O S T — Verify email OTP token.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const tokenHash = body.token_hash as string | undefined;
    const type = body.type as EmailOtpType | undefined;

    if (!tokenHash || !type) {
      return NextResponse.json(
        { error: "missing_params", message: "Missing token_hash or type" },
        { status: 400 },
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });

    if (error) {
      log.error("[auth/confirm] OTP verification failed:", error.message);
      return NextResponse.json(
        { error: "verification_failed", message: error.message },
        { status: 400 },
      );
    }

    // Log email_verified activity with timestamp
    if (data.user) {
      const verifiedAt = new Date().toISOString();
      try {
        await logActivity({
          userId: data.user.id,
          action: "email_verified",
          description: "Email address verified successfully",
          metadata: {
            email: data.user.email,
            email_verified_at: verifiedAt,
            verification_type: type,
          },
        });
      } catch (activityError) {
        // Non-fatal: activity logging should never block verification
        log.error("[auth/confirm] Failed to log email verification activity");
        captureError(activityError, "auth_confirm_activity_log");
      }
    }

    return NextResponse.json({
      success: true,
      redirect: `${config.app.url}/verified`,
    });
  } catch (error) {
    log.error("[auth/confirm] Unexpected error during email confirmation");
    captureError(error, "auth_confirm_route");
    return NextResponse.json(
      { error: "internal_error", message: "An unexpected error occurred" },
      { status: 500 },
    );
  }
}

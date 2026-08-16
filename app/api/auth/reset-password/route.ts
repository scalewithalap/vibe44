/**
 * =============================================================================
 * RESET PASSWORD
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { logActivity } from "@/lib/activity";
import { getTranslations } from "next-intl/server";
import { getAuthSchemas } from "@/lib/validations";
import { getClientIp } from "@/lib/utils";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import {
  edgeRateLimit,
  recordViolation,
  createRateLimitResponse,
  isRateLimitingEnabled,
} from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * =============================================================================
 * AUTH RESET PASSWORD API
 * =============================================================================
 *
 * Complete the password reset process.
 * Validates the session and updates the user's password.
 *
 * When MFA is enabled, Supabase requires AAL2 to call updateUser({ password }),
 * but the recovery session from PKCE code exchange only provides AAL1.
 * Since the user has already proven identity via the email recovery link,
 * we fall back to the admin client (auth.admin.updateUserById) to bypass
 * the AAL2 requirement.
 *
 * POST /api/auth/reset-password
 * =============================================================================
 */
export async function POST(request: NextRequest) {
  const tAuth = await getTranslations("Auth.serverActions");
  const tValidations = await getTranslations("Validations");

  try {
    // Rate limiting: Strict limits to prevent brute force on password reset
    if (isRateLimitingEnabled()) {
      const ip = getClientIp(request);
      const result = await edgeRateLimit(ip);
      if (!result.success) {
        await recordViolation(ip);
        return createRateLimitResponse(result);
      }
    }

    const supabase = await createClient();
    const body = await request.json();

    // Use factory schema
    const schemas = getAuthSchemas(tValidations);
    const parsed = schemas.resetPassword.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || tAuth("invalidInput") },
        { status: 400 },
      );
    }

    const { password } = parsed.data;

    // The user should be authenticated via the reset link
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: tAuth("invalidResetLink") },
        { status: 401 },
      );
    }

    // ─── Same-password detection ─────────────────────────────────────────
    // Attempt to sign in with the proposed new password to check if it
    // matches the current one. Uses a disposable client to avoid polluting
    // the recovery session's cookies.
    try {
      const { createClient: createRawClient } =
        await import("@supabase/supabase-js");
      const probeClient = createRawClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      );
      const { error: probeError } = await probeClient.auth.signInWithPassword({
        email: user.email!,
        password,
      });

      if (!probeError) {
        // Sign-in succeeded → new password equals old password
        return NextResponse.json(
          { error: tAuth("samePassword") },
          { status: 400 },
        );
      }
    } catch {
      // Probe failed (network, rate limit, etc.) — proceed with reset
      // rather than blocking the user.
    }

    // Attempt to update password via regular client first
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      // When MFA is enabled, Supabase requires AAL2 (TOTP verification) to
      // update the password. The recovery session only provides AAL1. Since
      // the user has already proven their identity via the email recovery link,
      // we use the admin client to bypass the AAL2 requirement.
      if (error.code === "insufficient_aal") {
        const admin = await createServiceRoleClient();
        const { error: adminError } = await admin.auth.admin.updateUserById(
          user.id,
          { password },
        );

        if (adminError) {
          log.error("Admin password reset error:", adminError);
          captureError(adminError, "auth_admin_reset_password_failed");
          await supabase.auth.signOut();
          return NextResponse.json(
            { error: tAuth("resetFailed") },
            { status: 400 },
          );
        }
      } else {
        log.error("Password reset error:", error);
        captureError(error, "auth_reset_password_failed");
        await supabase.auth.signOut();
        return NextResponse.json(
          { error: tAuth("resetFailed") },
          { status: 400 },
        );
      }
    }

    // Log activity
    await logActivity({
      userId: user.id,
      action: "password_change",
      description: "Password reset completed",
    });

    // Invalidate the recovery session so the user must log in with the new password.
    // Without this, the recovery session remains active and the user can navigate
    // to /dashboard without re-authenticating.
    await supabase.auth.signOut();

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("Reset password error:", error);
    captureError(error, "auth_reset_password_unexpected");
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch (e) {
      log.error("Failed to sign out after reset error:", e);
      captureError(e, "auth_reset_password_signout_failed");
    }
    return NextResponse.json(
      { error: tAuth("resetPasswordFailed") },
      { status: 500 },
    );
  }
}

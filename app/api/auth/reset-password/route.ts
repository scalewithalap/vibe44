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
import { logActivity } from "@/lib/activity";
import { getTranslations } from "next-intl/server";
import { getAuthSchemas } from "@/lib/validations";
import { getClientIp } from "@/lib/utils";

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

    // Update password
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      console.error("Password reset error:", error);
      return NextResponse.json(
        { error: tAuth("resetFailed") },
        { status: 400 },
      );
    }

    // Log activity
    await logActivity({
      userId: user.id,
      action: "password_change",
      description: "Password reset completed",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: tAuth("resetPasswordFailed") },
      { status: 500 },
    );
  }
}

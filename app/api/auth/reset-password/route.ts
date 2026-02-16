/**
 * =============================================================================
 * RESET PASSWORD
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { logActivity } from "@/lib/activity";
import {
  edgeRateLimit,
  recordViolation,
  createRateLimitResponse,
  isRateLimitingEnabled,
} from "@/lib/ratelimit";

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
  try {
    // Rate limiting: Strict limits to prevent brute force on password reset
    if (isRateLimitingEnabled()) {
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0] ?? "127.0.0.1";
      const result = await edgeRateLimit(ip);
      if (!result.success) {
        await recordViolation(ip);
        return createRateLimitResponse(result);
      }
    }

    const supabase = await createServerClient();
    const { password } = await request.json();

    if (!password || password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    // The user should be authenticated via the reset link
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Invalid or expired reset link" },
        { status: 401 },
      );
    }

    // Update password
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      console.error("Password reset error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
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
      { error: "Failed to reset password" },
      { status: 500 },
    );
  }
}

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
import { z } from "zod";
import { logActivity } from "@/lib/activity";

const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});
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

    const supabase = await createClient();
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid password" },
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

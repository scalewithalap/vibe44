/**
 * =============================================================================
 * DELETE ACCOUNT
 * =============================================================================
 *
 * API Route handler.
 * Delegates to the shared account deletion service for consistent behaviour
 * with the Server Action in `app/actions/user.ts`.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { performAccountDeletion } from "@/lib/services/account-deletion";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { z } from "zod";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const deleteAccountSchema = z.object({
  confirmEmail: z.email(),
});

/**
 * =============================================================================
 * USER ACCOUNT DELETION API
 * =============================================================================
 *
 * Permanently deletes a user account and all associated data.
 *
 * DELETE /api/user/delete-account
 * =============================================================================
 */
export async function DELETE(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    // Parse and validate request body
    const body = await request.json().catch(() => null);
    const parsed = deleteAccountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: t("invalidRequest") }, { status: 400 });
    }

    if (parsed.data.confirmEmail !== user.email) {
      return NextResponse.json({ error: t("emailMismatch") }, { status: 400 });
    }

    // -------------------------------------------------------------------------
    // Delegate to shared service
    // -------------------------------------------------------------------------
    const result = await performAccountDeletion(user.id, user.email ?? "");

    if (!result.success) {
      return NextResponse.json({ error: t("deleteFailed") }, { status: 500 });
    }

    // Sign out user (clears session cookies)
    await supabase.auth.signOut();

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("Account deletion error:", error);
    captureError(error, "delete_account");
    return NextResponse.json({ error: t("deleteFailed") }, { status: 500 });
  }
}

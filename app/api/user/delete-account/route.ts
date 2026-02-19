/**
 * =============================================================================
 * DELETE ACCOUNT
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { db } from "@/lib/db";
import {
  profiles,
  invoices,
  apiKeys,
  activityLogs,
  notificationPreferences,
  projects,
  subscriptions,
} from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

/**
 * =============================================================================
 * USER ACCOUNT DELETION API
 * =============================================================================
 *
 * Permanently deletes a user account and all associated data.
 * This includes profile, subscriptions, API keys, invoices, and activity logs.
 *
 * DELETE /api/user/delete-account
 * =============================================================================
 */
export async function DELETE(request: Request) {
  const t = await getTranslations("Common.serverErrors");
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    // Require email confirmation for safety
    const body = await request.json().catch(() => ({}));
    if (!body.confirmEmail || body.confirmEmail !== user.email) {
      return NextResponse.json({ error: t("emailMismatch") }, { status: 400 });
    }

    // Log deletion activity before deleting
    await logActivity({
      userId: user.id,
      action: "account_deleted",
      description: "User requested account deletion",
    });

    // Delete all user data (in order to avoid FK constraints)
    // Note: Most tables have CASCADE on delete from profiles, but explicit is safer
    await db.delete(apiKeys).where(eq(apiKeys.userId, user.id));
    await db.delete(activityLogs).where(eq(activityLogs.userId, user.id));
    await db
      .delete(notificationPreferences)
      .where(eq(notificationPreferences.userId, user.id));
    await db.delete(invoices).where(eq(invoices.userId, user.id));
    await db.delete(projects).where(eq(projects.userId, user.id));
    await db.delete(subscriptions).where(eq(subscriptions.userId, user.id));

    // Delete profile (this would cascade, but we're being explicit)
    await db.delete(profiles).where(eq(profiles.id, user.id));

    // Delete from Supabase Storage (avatars)
    await supabase.storage
      .from("avatars")
      .remove([
        `${user.id}/avatar.jpg`,
        `${user.id}/avatar.png`,
        `${user.id}/avatar.webp`,
      ]);

    // Sign out user first (clears session cookies)
    await supabase.auth.signOut();

    // Delete auth user using admin client (requires service role key)
    // This is the critical step that actually removes the user from auth.users
    try {
      const adminClient = getSupabaseAdmin();
      const { error: deleteError } = await adminClient.auth.admin.deleteUser(
        user.id,
      );

      if (deleteError) {
        console.error("Failed to delete auth user:", deleteError);
        // Don't fail the request - user data is already deleted
        // They just won't be able to sign up with the same email for a while
      }
    } catch (adminError) {
      console.error("Admin client error:", adminError);
      // Continue even if admin deletion fails - data is deleted
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Account deletion error:", error);
    return NextResponse.json({ error: t("deleteFailed") }, { status: 500 });
  }
}

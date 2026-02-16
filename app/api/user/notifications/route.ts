/**
 * =============================================================================
 * NOTIFICATIONS
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { notificationPreferences } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * =============================================================================
 * USER NOTIFICATIONS API
 * =============================================================================
 *
 * Manage user notification preferences.
 *
 * GET   - Get current preferences
 * PATCH - Update preferences
 * =============================================================================
 */
export async function GET() {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let [prefs] = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, user.id));

    // Create default preferences if none exist
    if (!prefs) {
      [prefs] = await db
        .insert(notificationPreferences)
        .values({ userId: user.id })
        .returning();
    }

    return NextResponse.json({
      marketingEmails: prefs.marketingEmails,
      securityEmails: prefs.securityEmails,
      productUpdates: prefs.productUpdates,
      weeklyDigest: prefs.weeklyDigest,
    });
  } catch (error) {
    console.error("Notification prefs GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch preferences" },
      { status: 500 },
    );
  }
}

// PATCH /api/user/notifications - Update notification preferences
/**
 * Handles PATCH requests for user notifications.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(request: Request) {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const updates: Partial<{
      marketingEmails: boolean;
      securityEmails: boolean;
      productUpdates: boolean;
      weeklyDigest: boolean;
    }> = {};

    // Only include valid boolean fields
    if (typeof body.marketingEmails === "boolean") {
      updates.marketingEmails = body.marketingEmails;
    }
    if (typeof body.securityEmails === "boolean") {
      updates.securityEmails = body.securityEmails;
    }
    if (typeof body.productUpdates === "boolean") {
      updates.productUpdates = body.productUpdates;
    }
    if (typeof body.weeklyDigest === "boolean") {
      updates.weeklyDigest = body.weeklyDigest;
    }

    // Upsert preferences
    const [existing] = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, user.id));

    let result;
    if (existing) {
      [result] = await db
        .update(notificationPreferences)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(notificationPreferences.userId, user.id))
        .returning();
    } else {
      [result] = await db
        .insert(notificationPreferences)
        .values({ userId: user.id, ...updates })
        .returning();
    }

    return NextResponse.json({
      marketingEmails: result.marketingEmails,
      securityEmails: result.securityEmails,
      productUpdates: result.productUpdates,
      weeklyDigest: result.weeklyDigest,
    });
  } catch (error) {
    console.error("Notification prefs PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update preferences" },
      { status: 500 },
    );
  }
}

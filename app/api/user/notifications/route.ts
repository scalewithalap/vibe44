/**
 * =============================================================================
 * NOTIFICATIONS
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { notificationPreferences } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

const updateNotificationsSchema = z.object({
  marketingEmails: z.boolean().optional(),
  securityEmails: z.boolean().optional(),
  productUpdates: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),
});

export const dynamic = "force-dynamic";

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
export async function GET(request: NextRequest) {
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

    let [prefs] = await db
      .select({
        marketingEmails: notificationPreferences.marketingEmails,
        securityEmails: notificationPreferences.securityEmails,
        productUpdates: notificationPreferences.productUpdates,
        weeklyDigest: notificationPreferences.weeklyDigest,
      })
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, user.id));

    // Create default preferences if none exist
    if (!prefs) {
      const [created] = await db
        .insert(notificationPreferences)
        .values({ userId: user.id })
        .returning({
          marketingEmails: notificationPreferences.marketingEmails,
          securityEmails: notificationPreferences.securityEmails,
          productUpdates: notificationPreferences.productUpdates,
          weeklyDigest: notificationPreferences.weeklyDigest,
        });
      prefs = created;
    }

    return NextResponse.json({
      marketingEmails: prefs.marketingEmails,
      securityEmails: prefs.securityEmails,
      productUpdates: prefs.productUpdates,
      weeklyDigest: prefs.weeklyDigest,
    });
  } catch (error) {
    log.error("Notification prefs GET error:", error);
    captureError(error, "get_notification_prefs");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

// PATCH /api/user/notifications - Update notification preferences
/**
 * Handles PATCH requests for user notifications.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(request: NextRequest) {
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

    const body = await request.json();
    const parsed = updateNotificationsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: t("invalidRequest") },
        { status: 400 },
      );
    }

    const updates = parsed.data;

    // Atomic upsert with onConflictDoUpdate
    const [result] = await db
      .insert(notificationPreferences)
      .values({ userId: user.id, ...updates })
      .onConflictDoUpdate({
        target: notificationPreferences.userId,
        set: { ...updates, updatedAt: new Date() },
      })
      .returning({
        marketingEmails: notificationPreferences.marketingEmails,
        securityEmails: notificationPreferences.securityEmails,
        productUpdates: notificationPreferences.productUpdates,
        weeklyDigest: notificationPreferences.weeklyDigest,
      });

    return NextResponse.json({
      marketingEmails: result.marketingEmails,
      securityEmails: result.securityEmails,
      productUpdates: result.productUpdates,
      weeklyDigest: result.weeklyDigest,
    });
  } catch (error) {
    log.error("Notification prefs PATCH error:", error);
    captureError(error, "update_notification_prefs");
    return NextResponse.json({ error: t("updateFailed") }, { status: 500 });
  }
}

/**
 * =============================================================================
 * WAITLIST
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

/**
 * =============================================================================
 * WAITLIST SERVER ACTIONS
 * =============================================================================
 *
 * Handles waitlist signups for pre-launch marketing.
 * Data is stored in the `waitlist_subscribers` table and displayed in admin panel.
 */

import { z } from "zod";
import { db } from "@/lib/db";
import { waitlistSubscribers } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { rateLimit, isRateLimitingEnabled } from "@/lib/ratelimit";
import { verifyAdmin } from "@/lib/admin";
import { isWaitlistEnabled } from "@/lib/config/app";
import type { ActionResult } from "@/lib/types/action-result";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

const addToWaitlistSchema = z.object({
  email: z.email().max(255),
  source: z.string().max(100).default("website"),
});

const removeFromWaitlistSchema = z.object({
  id: z.uuid(),
});

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Represents a waitlist subscriber.
 */
export interface WaitlistEntry {
  id: string;
  email: string;
  source: string | null;
  createdAt: Date | null;
}

// -----------------------------------------------------------------------------
// ADD TO WAITLIST
// -----------------------------------------------------------------------------

/**
 * Add an email to the waitlist.
 * Handles duplicate emails gracefully.
 */
export async function addToWaitlist(
  email: string,
  source: string = "website",
): Promise<ActionResult> {
  if (!isWaitlistEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  try {
    const parsed = addToWaitlistSchema.safeParse({ email, source });
    if (!parsed.success) {
      const tCommon = await getTranslations("Common.serverErrors");
      return {
        success: false,
        error: tCommon("invalidInput"),
      };
    }

    // Rate limit by IP to prevent spam signups
    if (isRateLimitingEnabled()) {
      const headersList = await headers();
      const ip =
        headersList.get("x-real-ip") ||
        headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "unknown";
      const rateLimitResult = await rateLimit(`waitlist:${ip}`, "free");
      if (!rateLimitResult.success) {
        const tCommon = await getTranslations("Common.serverErrors");
        return { success: false, error: tCommon("rateLimit") };
      }
    }

    // Normalize email
    const normalizedEmail = parsed.data.email.toLowerCase().trim();

    // Check for existing entry
    const existing = await db
      .select()
      .from(waitlistSubscribers)
      .where(eq(waitlistSubscribers.email, normalizedEmail))
      .limit(1);

    if (existing.length > 0) {
      // Already on waitlist - return success silently
      return { success: true };
    }

    // Insert new entry
    await db.insert(waitlistSubscribers).values({
      email: normalizedEmail,
      source: parsed.data.source,
    });

    return { success: true };
  } catch (error) {
    console.error("[addToWaitlist] Error:", error);
    const tWaitlist = await getTranslations("Marketing.Waitlist");
    return { success: false, error: tWaitlist("error") };
  }
}

// -----------------------------------------------------------------------------
// GET WAITLIST (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Get waitlist entries for admin panel with cursor-based pagination.
 * Ordered by newest first.
 * @param cursor - Optional cursor (entry ID) to start after
 * @param limit - Number of entries per page (default 50, max 100)
 */
export async function getWaitlist(
  cursor?: string,
  limit: number = 50,
): Promise<
  ActionResult<{
    entries: WaitlistEntry[];
    nextCursor: string | null;
    hasMore: boolean;
  }>
> {
  if (!isWaitlistEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const pageSize = Math.min(Math.max(1, limit), 100);

    // Build cursor condition
    const conditions = [];
    if (cursor) {
      const [cursorEntry] = await db
        .select({ createdAt: waitlistSubscribers.createdAt })
        .from(waitlistSubscribers)
        .where(eq(waitlistSubscribers.id, cursor))
        .limit(1);

      if (cursorEntry?.createdAt) {
        conditions.push(
          sql`(${waitlistSubscribers.createdAt} < ${cursorEntry.createdAt} OR (${waitlistSubscribers.createdAt} = ${cursorEntry.createdAt} AND ${waitlistSubscribers.id} > ${cursor}))`,
        );
      }
    }

    const whereClause = conditions.length > 0 ? conditions[0] : undefined;

    const entries = await db
      .select()
      .from(waitlistSubscribers)
      .where(whereClause)
      .orderBy(desc(waitlistSubscribers.createdAt), waitlistSubscribers.id)
      .limit(pageSize + 1);

    const hasMore = entries.length > pageSize;
    const resultEntries = hasMore ? entries.slice(0, pageSize) : entries;
    const nextCursor = hasMore
      ? (resultEntries[resultEntries.length - 1]?.id ?? null)
      : null;

    return {
      success: true,
      data: { entries: resultEntries, nextCursor, hasMore },
    };
  } catch (error) {
    console.error("[getWaitlist] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET WAITLIST COUNT (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Get total count of waitlist signups.
 */
export async function getWaitlistCount(): Promise<ActionResult<number>> {
  if (!isWaitlistEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(waitlistSubscribers);

    return { success: true, data: result[0]?.count || 0 };
  } catch (error) {
    console.error("[getWaitlistCount] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// REMOVE FROM WAITLIST (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Remove an email from the waitlist.
 */
export async function removeFromWaitlist(id: string): Promise<ActionResult> {
  if (!isWaitlistEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const parsed = removeFromWaitlistSchema.safeParse({ id });
    if (!parsed.success) {
      const tCommon = await getTranslations("Common.serverErrors");
      return {
        success: false,
        error: tCommon("invalidInput"),
      };
    }

    await db
      .delete(waitlistSubscribers)
      .where(eq(waitlistSubscribers.id, parsed.data.id));
    return { success: true };
  } catch (error) {
    console.error("[removeFromWaitlist] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

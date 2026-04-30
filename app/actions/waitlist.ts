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
 * Handles waitlist signups and admin approval workflow.
 * Data is stored in the `waitlist_subscribers` table and displayed in admin panel.
 *
 * FLOW:
 * 1. User submits email (+ optional name) via waitlist form → addToWaitlist()
 * 2. Admin reviews entries in /super-admin/waitlist → getWaitlist()
 * 3. Admin approves/rejects → approveWaitlistEntry() / rejectWaitlistEntry()
 * 4. On approval, an automated email is sent → sendWaitlistApprovedEmail()
 * 5. Auth flow checks approval status → checkWaitlistApproval()
 */

import { z } from "zod";
import { db } from "@/lib/db";
import { waitlistSubscribers } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { getClientIp } from "@/lib/utils";
import { getTranslations } from "next-intl/server";
import { rateLimit, isRateLimitingEnabled } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { verifyAdmin } from "@/lib/super-admin";
import { isWaitlistEnabled } from "@/lib/config/app";
import { revalidatePath } from "next/cache";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import type { ActionResult } from "@/lib/types/action-result";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

const addToWaitlistSchema = z.object({
  email: z.email().max(255),
  fullName: z.string().max(200).optional(),
  source: z.string().max(100).default("website"),
  locale: z.string().max(10).default("en"),
});

const entryIdSchema = z.object({
  id: z.uuid(),
});

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Waitlist subscriber status.
 */
export type WaitlistStatus = "pending" | "approved" | "rejected";

/**
 * Represents a waitlist subscriber.
 */
export interface WaitlistEntry {
  id: string;
  email: string;
  fullName: string | null;
  source: string | null;
  status: string;
  locale: string;
  approvedAt: Date | null;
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
  fullName?: string,
  source: string = "website",
  locale: string = "en",
): Promise<ActionResult> {
  if (!isWaitlistEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  try {
    const parsed = addToWaitlistSchema.safeParse({
      email,
      fullName,
      source,
      locale,
    });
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
      const ip = getClientIp({ headers: headersList }, "unknown");
      const rateLimitResult = await rateLimit(`waitlist:${ip}`, getDefaultTierId());
      if (!rateLimitResult.success) {
        const tCommon = await getTranslations("Common.serverErrors");
        return { success: false, error: tCommon("rateLimit") };
      }
    }

    // Normalize email
    const normalizedEmail = parsed.data.email.toLowerCase().trim();

    // Check for existing entry
    const existing = await db
      .select({ id: waitlistSubscribers.id })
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
      fullName: parsed.data.fullName?.trim() || null,
      source: parsed.data.source,
      locale: parsed.data.locale,
    });

    return { success: true };
  } catch (error) {
    log.error("[addToWaitlist] Error:", error);
    captureError(error, "add_to_waitlist");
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
      .select({
        id: waitlistSubscribers.id,
        email: waitlistSubscribers.email,
        fullName: waitlistSubscribers.fullName,
        source: waitlistSubscribers.source,
        status: waitlistSubscribers.status,
        locale: waitlistSubscribers.locale,
        approvedAt: waitlistSubscribers.approvedAt,
        createdAt: waitlistSubscribers.createdAt,
      })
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
    log.error("[getWaitlist] Error:", error);
    captureError(error, "get_waitlist");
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
    log.error("[getWaitlistCount] Error:", error);
    captureError(error, "get_waitlist_count");
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// APPROVE WAITLIST ENTRY (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Approve a waitlist entry and send notification email.
 * Sets status to 'approved' and records the approval timestamp.
 */
export async function approveWaitlistEntry(id: string): Promise<ActionResult> {
  if (!isWaitlistEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const parsed = entryIdSchema.safeParse({ id });
    if (!parsed.success) {
      const tCommon = await getTranslations("Common.serverErrors");
      return { success: false, error: tCommon("invalidInput") };
    }

    // Get entry before updating (for email)
    const [entry] = await db
      .select({
        id: waitlistSubscribers.id,
        email: waitlistSubscribers.email,
        fullName: waitlistSubscribers.fullName,
        status: waitlistSubscribers.status,
        locale: waitlistSubscribers.locale,
      })
      .from(waitlistSubscribers)
      .where(eq(waitlistSubscribers.id, parsed.data.id))
      .limit(1);

    if (!entry) {
      return { success: false, error: "Entry not found" };
    }

    if (entry.status === "approved") {
      return { success: true }; // Already approved
    }

    // Update status
    await db
      .update(waitlistSubscribers)
      .set({
        status: "approved",
        approvedAt: new Date(),
      })
      .where(eq(waitlistSubscribers.id, parsed.data.id));

    // Send approval email (fire-and-forget to not block the response)
    try {
      const { sendWaitlistApprovedEmail } = await import("@/lib/email");
      const { config } = await import("@/lib/config/app");
      await sendWaitlistApprovedEmail({
        to: entry.email,
        name: entry.fullName || entry.email.split("@")[0],
        loginUrl: `${config.app.url}/login`,
        locale: entry.locale,
      });
    } catch (emailError) {
      // Log but don't fail the approval — the status is already updated
      log.error("[approveWaitlistEntry] Email send failed:", emailError);
      captureError(emailError, "approve_waitlist_email");
    }

    revalidatePath("/super-admin/waitlist");
    return { success: true };
  } catch (error) {
    log.error("[approveWaitlistEntry] Error:", error);
    captureError(error, "approve_waitlist_entry");
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// REJECT WAITLIST ENTRY (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Reject a waitlist entry.
 * Sets status to 'rejected'.
 */
export async function rejectWaitlistEntry(id: string): Promise<ActionResult> {
  if (!isWaitlistEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const parsed = entryIdSchema.safeParse({ id });
    if (!parsed.success) {
      const tCommon = await getTranslations("Common.serverErrors");
      return { success: false, error: tCommon("invalidInput") };
    }

    await db
      .update(waitlistSubscribers)
      .set({ status: "rejected" })
      .where(eq(waitlistSubscribers.id, parsed.data.id));

    revalidatePath("/super-admin/waitlist");
    return { success: true };
  } catch (error) {
    log.error("[rejectWaitlistEntry] Error:", error);
    captureError(error, "reject_waitlist_entry");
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

    const parsed = entryIdSchema.safeParse({ id });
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

    revalidatePath("/super-admin/waitlist");
    return { success: true };
  } catch (error) {
    log.error("[removeFromWaitlist] Error:", error);
    captureError(error, "remove_from_waitlist");
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// CHECK WAITLIST APPROVAL (AUTH FLOW)
// -----------------------------------------------------------------------------

/**
 * Check if an email has been approved on the waitlist.
 * Used by the auth flow to block unapproved users when waitlist is enabled.
 *
 * Returns:
 * - { approved: true } if waitlist is OFF or email is approved
 * - { approved: false } if waitlist is ON and email is not approved
 */
export async function checkWaitlistApproval(
  email: string,
): Promise<{ approved: boolean; fullName?: string | null }> {
  if (!isWaitlistEnabled()) {
    return { approved: true }; // Waitlist is off — everyone is allowed
  }

  try {
    const normalizedEmail = email.toLowerCase().trim();

    const [entry] = await db
      .select({
        status: waitlistSubscribers.status,
        fullName: waitlistSubscribers.fullName,
      })
      .from(waitlistSubscribers)
      .where(eq(waitlistSubscribers.email, normalizedEmail))
      .limit(1);

    return {
      approved: entry?.status === "approved",
      fullName: entry?.fullName,
    };
  } catch (error) {
    log.error("[checkWaitlistApproval] Error:", error);
    captureError(error, "check_waitlist_approval");
    // Fail-open: if we can't check, don't block login
    return { approved: true, fullName: null };
  }
}

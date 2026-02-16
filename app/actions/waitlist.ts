/**
 * =============================================================================
 * WAITLIST
 * =============================================================================
 *
 * Server Action.
 *
 * @see agentnative-frontend/SKILL.md for design system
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
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { waitlistSubscribers, profiles } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { getTranslations } from "next-intl/server";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

const addToWaitlistSchema = z.object({
  email: z.email("Invalid email address").max(255),
  source: z.string().max(100).default("website"),
});

const removeFromWaitlistSchema = z.object({
  id: z.string().uuid("Invalid ID format"),
});

// -----------------------------------------------------------------------------
// AUTH HELPERS
// -----------------------------------------------------------------------------

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const t = await getTranslations("Common.serverErrors");
    throw new Error(t("unauthorized"));
  }

  const [profile] = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, user.id));

  if (!profile || profile.role !== "super-admin") {
    const t = await getTranslations("Common.serverErrors");
    throw new Error(t("forbidden"));
  }

  return user;
}

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Standard response format for server actions.
 */
interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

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
  try {
    const parsed = addToWaitlistSchema.safeParse({ email, source });
    if (!parsed.success) {
      const tCommon = await getTranslations("Common.serverErrors");
      return {
        success: false,
        error: tCommon("invalidInput"),
      };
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
 * Get all waitlist entries for admin panel.
 * Ordered by newest first.
 */
export async function getWaitlist(): Promise<ActionResult<WaitlistEntry[]>> {
  try {
    await requireAdmin();

    const entries = await db
      .select()
      .from(waitlistSubscribers)
      .orderBy(desc(waitlistSubscribers.createdAt));

    return { success: true, data: entries };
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
  try {
    await requireAdmin();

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
  try {
    await requireAdmin();

    const parsed = removeFromWaitlistSchema.safeParse({ id });
    if (!parsed.success) {
      const tCommon = await getTranslations("Common.serverErrors");
      return {
        success: false,
        error: tCommon("invalidInput"),
      };
    }

    await db.delete(waitlistSubscribers).where(eq(waitlistSubscribers.id, id));
    return { success: true };
  } catch (error) {
    console.error("[removeFromWaitlist] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

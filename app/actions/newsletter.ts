/**
 * =============================================================================
 * NEWSLETTER
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

/**
 * =============================================================================
 * NEWSLETTER SERVER ACTIONS
 * =============================================================================
 *
 * Pure newsletter subscription management — independent of the waitlist system.
 * Handles public email signups and admin CRUD for managing subscribers.
 *
 * FLOW:
 * 1. User submits email via newsletter form → subscribeToNewsletter()
 * 2. Admin reviews entries in /super-admin/newsletter → getNewsletterSubscribers()
 * 3. Admin can remove entries → deleteNewsletterSubscriber()
 *
 * @module app/actions/newsletter
 */

import { z } from "zod";
import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { getClientIp } from "@/lib/utils";
import { rateLimit, isRateLimitingEnabled } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { verifyAdmin } from "@/lib/super-admin";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";
import type { ActionResult } from "@/lib/types/action-result";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

const subscribeSchema = z.object({
  email: z.email().max(255),
  source: z.string().max(100).default("website"),
});

const entryIdSchema = z.object({
  id: z.uuid(),
});

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Represents a newsletter subscriber.
 */
export interface NewsletterSubscriberEntry {
  id: string;
  email: string;
  source: string | null;
  status: string;
  unsubscribedAt: Date | null;
  createdAt: Date | null;
}

// -----------------------------------------------------------------------------
// SUBSCRIBE TO NEWSLETTER (PUBLIC — NO AUTH)
// -----------------------------------------------------------------------------

/**
 * Subscribe an email to the newsletter.
 * Rate-limited by IP. Handles duplicate emails gracefully (returns success silently).
 * Independent of the waitlist feature flag.
 */
export async function subscribeToNewsletter(
  email: string,
  source: string = "website",
): Promise<ActionResult> {
  try {
    // 1. Validate input
    const parsed = subscribeSchema.safeParse({ email, source });
    if (!parsed.success) {
      const tCommon = await getTranslations("Common.serverErrors");
      return { success: false, error: tCommon("invalidInput") };
    }

    // 2. Rate limit by IP to prevent spam signups
    if (isRateLimitingEnabled()) {
      const headersList = await headers();
      const ip = getClientIp({ headers: headersList }, "unknown");
      const rateLimitResult = await rateLimit(`newsletter:${ip}`, getDefaultTierId());
      if (!rateLimitResult.success) {
        const tCommon = await getTranslations("Common.serverErrors");
        return { success: false, error: tCommon("rateLimit") };
      }
    }

    // 3. Normalize email
    const normalizedEmail = parsed.data.email.toLowerCase().trim();

    // 4. Check for existing entry (idempotent — no error on duplicate)
    const existing = await db
      .select({ id: newsletterSubscribers.id })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, normalizedEmail))
      .limit(1);

    if (existing.length > 0) {
      return { success: true }; // Already subscribed — silent success
    }

    // 5. Insert new subscriber
    await db.insert(newsletterSubscribers).values({
      email: normalizedEmail,
      source: parsed.data.source,
    });

    return { success: true };
  } catch (error) {
    captureError(error, "subscribeToNewsletter");
    log.error("[subscribeToNewsletter] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET NEWSLETTER SUBSCRIBERS (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Get all newsletter subscribers for admin panel.
 * Ordered by newest first. Includes total count.
 */
export async function getNewsletterSubscribers(): Promise<
  ActionResult<{ subscribers: NewsletterSubscriberEntry[]; totalCount: number }>
> {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const [subscribers, countResult] = await Promise.all([
      db
        .select({
          id: newsletterSubscribers.id,
          email: newsletterSubscribers.email,
          source: newsletterSubscribers.source,
          status: newsletterSubscribers.status,
          unsubscribedAt: newsletterSubscribers.unsubscribedAt,
          createdAt: newsletterSubscribers.createdAt,
        })
        .from(newsletterSubscribers)
        .orderBy(desc(newsletterSubscribers.createdAt))
        .limit(500),
      db
        .select({ count: sql<number>`count(*)` })
        .from(newsletterSubscribers),
    ]);

    return {
      success: true,
      data: {
        subscribers,
        totalCount: countResult[0]?.count || 0,
      },
    };
  } catch (error) {
    captureError(error, "getNewsletterSubscribers");
    log.error("[getNewsletterSubscribers] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// DELETE NEWSLETTER SUBSCRIBER (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Permanently delete a newsletter subscriber.
 */
export async function deleteNewsletterSubscriber(
  id: string,
): Promise<ActionResult> {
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
      .delete(newsletterSubscribers)
      .where(eq(newsletterSubscribers.id, parsed.data.id));

    revalidatePath("/super-admin/newsletter");

    return { success: true };
  } catch (error) {
    captureError(error, "deleteNewsletterSubscriber");
    log.error("[deleteNewsletterSubscriber] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

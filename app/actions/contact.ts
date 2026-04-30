/**
 * =============================================================================
 * CONTACT
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

/**
 * =============================================================================
 * CONTACT FORM SERVER ACTIONS
 * =============================================================================
 *
 * Public contact form submission + admin CRUD for managing submissions.
 * Public action is rate-limited (3/hour per IP). Admin actions require
 * Super Admin role check via Supabase Auth.
 *
 * @module app/actions/contact
 */

import { db } from "@/lib/db";
import { contactSubmissions } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { headers, cookies } from "next/headers";
import { getClientIp } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { rateLimit, isRateLimitingEnabled } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { sendContactNotificationEmail } from "@/lib/email";
import { getContactSchemas } from "@/lib/validations";
import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";
import { getTranslations } from "next-intl/server";
import { verifyAdmin } from "@/lib/super-admin";
import type { ActionResult } from "@/lib/types/action-result";
import { z } from "zod";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Represents a contact form submission.
 */
export interface ContactSubmissionEntry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  adminNotes: string | null;
  browser: string | null;
  os: string | null;
  createdAt: Date | null;
  user?: {
    fullName: string | null;
    avatarUrl: string | null;
  } | null;
}

// -----------------------------------------------------------------------------
// SUBMIT CONTACT FORM (PUBLIC — NO AUTH)
// -----------------------------------------------------------------------------

/**
 * Submit a contact form.
 * Rate-limited to 3 submissions per hour per IP address.
 * Sends email notification to admin on successful submission.
 */
export async function submitContactForm(input: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<ActionResult<{ id: string }>> {
  try {
    // 1. Validate input
    const t = await getTranslations("Validations");
    const contactSchemas = getContactSchemas(t);
    const parsed = contactSchemas.submit.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || t("invalidInput"),
      };
    }

    // 2. Extract Metadata (IP, Browser, OS)
    const headersList = await headers();
    const userAgent = headersList.get("user-agent") || "unknown";
    const ip = getClientIp({ headers: headersList }, "unknown");

    // Simple UA parsing (no dependencies)
    let browser = "Other";
    if (userAgent.includes("Firefox")) browser = "Firefox";
    else if (userAgent.includes("Edg")) browser = "Edge";
    else if (userAgent.includes("Chrome")) browser = "Chrome";
    else if (userAgent.includes("Safari")) browser = "Safari";

    let os = "Other";
    if (userAgent.includes("Windows")) os = "Windows";
    else if (userAgent.includes("Mac OS X")) os = "macOS";
    else if (userAgent.includes("Android")) os = "Android";
    else if (userAgent.includes("iPhone") || userAgent.includes("iPad"))
      os = "iOS";
    else if (userAgent.includes("Linux")) os = "Linux";

    // 3. Rate limit by IP
    if (isRateLimitingEnabled()) {
      const rateLimitResult = await rateLimit(
        `contact:${ip}`,
        getDefaultTierId(),
      );

      if (!rateLimitResult.success) {
        const tCommon = await getTranslations("Common.serverErrors");
        return {
          success: false,
          error: tCommon("rateLimit"),
        };
      }
    }

    // 3. Insert into database
    const [submission] = await db
      .insert(contactSubmissions)
      .values({
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase().trim(),
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
        browser,
        os,
      })
      .returning({ id: contactSubmissions.id });

    // 4. Send admin notification email (fire-and-forget)
    const adminEmail = process.env.PUBLIC_SUPPORT_EMAIL;
    if (adminEmail) {
      // Read user's locale preference for i18n email content
      const cookieStore = await cookies();
      const locale = cookieStore.get("NEXT_LOCALE")?.value ?? "en";

      sendContactNotificationEmail({
        to: adminEmail,
        senderName: parsed.data.name,
        senderEmail: parsed.data.email,
        phone: parsed.data.phone || undefined,
        subject: parsed.data.subject,
        message: parsed.data.message,
        submittedAt: new Date().toISOString(),
        locale,
      }).catch((err) => {
        log.error("[submitContactForm] Email notification failed:", err);
      });
    }

    return { success: true, data: { id: submission.id } };
  } catch (error) {
    captureError(error, "submitContactForm");
    log.error("[submitContactForm] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET CONTACT SUBMISSIONS (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Get all contact submissions for admin panel.
 * Ordered by newest first. Includes total count.
 */
export async function getContactSubmissions(): Promise<
  ActionResult<{ submissions: ContactSubmissionEntry[]; totalCount: number }>
> {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const [submissions, countResult] = await Promise.all([
      db
        .select({
          id: contactSubmissions.id,
          name: contactSubmissions.name,
          email: contactSubmissions.email,
          phone: contactSubmissions.phone,
          subject: contactSubmissions.subject,
          message: contactSubmissions.message,
          status: contactSubmissions.status,
          adminNotes: contactSubmissions.adminNotes,
          browser: contactSubmissions.browser,
          os: contactSubmissions.os,
          createdAt: contactSubmissions.createdAt,
        })
        .from(contactSubmissions)
        .orderBy(desc(contactSubmissions.createdAt))
        .limit(200),
      db.select({ count: sql<number>`count(*)` }).from(contactSubmissions),
    ]);

    return {
      success: true,
      data: {
        submissions,
        totalCount: countResult[0]?.count || 0,
      },
    };
  } catch (error) {
    captureError(error, "getContactSubmissions");
    log.error("[getContactSubmissions] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET CONTACT SUBMISSION BY ID (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Get a single contact submission by ID.
 * Automatically marks as 'read' if status is 'new'.
 */
export async function getContactSubmissionById(
  id: string,
): Promise<ActionResult<ContactSubmissionEntry>> {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const [submission] = await db
      .select({
        id: contactSubmissions.id,
        name: contactSubmissions.name,
        email: contactSubmissions.email,
        phone: contactSubmissions.phone,
        subject: contactSubmissions.subject,
        message: contactSubmissions.message,
        status: contactSubmissions.status,
        adminNotes: contactSubmissions.adminNotes,
        browser: contactSubmissions.browser,
        os: contactSubmissions.os,
        createdAt: contactSubmissions.createdAt,
      })
      .from(contactSubmissions)
      .where(eq(contactSubmissions.id, id))
      .limit(1);

    if (!submission) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("notFound") };
    }

    // Lookup user profile by email
    const { profiles } = await import("@/lib/db/schema");
    const [profile] = await db
      .select({
        fullName: profiles.fullName,
        avatarUrl: profiles.avatarUrl,
      })
      .from(profiles)
      .where(eq(profiles.email, submission.email))
      .limit(1);

    const submissionWithUser: ContactSubmissionEntry = {
      ...submission,
      user: profile || null,
    };

    // Auto-mark as read
    if (submission.status === "new") {
      await db
        .update(contactSubmissions)
        .set({ status: "read" })
        .where(eq(contactSubmissions.id, id));

      submissionWithUser.status = "read";
    }

    return { success: true, data: submissionWithUser };
  } catch (error) {
    captureError(error, "getContactSubmissionById");
    log.error("[getContactSubmissionById] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// UPDATE CONTACT SUBMISSION (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Update a contact submission's status and/or admin notes.
 */
export async function updateContactSubmission(input: {
  id: string;
  status: "new" | "read" | "replied" | "archived";
  adminNotes?: string | null;
}): Promise<ActionResult> {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const t = await getTranslations("Validations");
    const contactSchemas = getContactSchemas(t);
    const parsed = contactSchemas.updateStatus.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || t("invalidInput"),
      };
    }

    const updateData: Record<string, unknown> = {
      status: parsed.data.status,
    };

    if (parsed.data.adminNotes !== undefined) {
      updateData.adminNotes = parsed.data.adminNotes;
    }

    await db
      .update(contactSubmissions)
      .set(updateData)
      .where(eq(contactSubmissions.id, parsed.data.id));

    revalidatePath("/super-admin/contacts");

    return { success: true };
  } catch (error) {
    captureError(error, "updateContactSubmission");
    log.error("[updateContactSubmission] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// DELETE CONTACT SUBMISSION (ADMIN)
// -----------------------------------------------------------------------------

/**
 * Permanently delete a contact submission.
 */
export async function deleteContactSubmission(
  id: string,
): Promise<ActionResult> {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    // Validate UUID format
    const idResult = z.uuid().safeParse(id);
    if (!idResult.success) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("invalidInput") };
    }

    await db.delete(contactSubmissions).where(eq(contactSubmissions.id, id));

    revalidatePath("/super-admin/contacts");

    return { success: true };
  } catch (error) {
    captureError(error, "deleteContactSubmission");
    log.error("[deleteContactSubmission] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET NEW SUBMISSIONS COUNT (ADMIN – for badge/notification)
// -----------------------------------------------------------------------------

/**
 * Get count of unread ("new") contact submissions.
 */
export async function getNewContactCount(): Promise<ActionResult<number>> {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("forbidden") };
    }

    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(contactSubmissions)
      .where(eq(contactSubmissions.status, "new"));

    return { success: true, data: result[0]?.count || 0 };
  } catch (error) {
    captureError(error, "getNewContactCount");
    log.error("[getNewContactCount] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

/**
 * =============================================================================
 * CONTACT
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
import { contactSubmissions, profiles } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { headers, cookies } from "next/headers";
import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { rateLimit, isRateLimitingEnabled } from "@/lib/ratelimit";
import { sendContactNotificationEmail } from "@/lib/email";
import { getContactSchemas } from "@/lib/validations";
import { captureError } from "@/lib/system/sentry";
import { getTranslations } from "next-intl/server";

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
  createdAt: Date | null;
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
        error: parsed.error.issues[0]?.message || "Invalid input",
      };
    }

    // 2. Rate limit by IP
    if (isRateLimitingEnabled()) {
      const headersList = await headers();
      const ip =
        headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        headersList.get("x-real-ip") ||
        "unknown";

      const rateLimitResult = await rateLimit(`contact:${ip}`, "free");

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
      })
      .returning({ id: contactSubmissions.id });

    // 4. Send admin notification email (fire-and-forget)
    const adminEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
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
        submittedAt: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        locale,
      }).catch((err) => {
        console.error("[submitContactForm] Email notification failed:", err);
      });
    }

    return { success: true, data: { id: submission.id } };
  } catch (error) {
    captureError(error, "submitContactForm");
    console.error("[submitContactForm] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// HELPERS: ADMIN AUTH CHECK
// -----------------------------------------------------------------------------

async function requireAdmin(): Promise<
  { authorized: true; userId: string } | { authorized: false; error: string }
> {
  const t = await getTranslations("Common.serverErrors");
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authorized: false, error: t("unauthorized") };
  }

  // Check for super-admin role
  const profile = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  if (profile[0]?.role !== "super-admin") {
    return { authorized: false, error: t("forbidden") };
  }

  return { authorized: true, userId: user.id };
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
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const [submissions, countResult] = await Promise.all([
      db
        .select()
        .from(contactSubmissions)
        .orderBy(desc(contactSubmissions.createdAt)),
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
    console.error("[getContactSubmissions] Error:", error);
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
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const [submission] = await db
      .select()
      .from(contactSubmissions)
      .where(eq(contactSubmissions.id, id))
      .limit(1);

    if (!submission) {
      const t = await getTranslations("Common.serverErrors");
      return { success: false, error: t("notFound") };
    }

    // Auto-mark as read
    if (submission.status === "new") {
      await db
        .update(contactSubmissions)
        .set({ status: "read" })
        .where(eq(contactSubmissions.id, id));

      submission.status = "read";
    }

    return { success: true, data: submission };
  } catch (error) {
    captureError(error, "getContactSubmissionById");
    console.error("[getContactSubmissionById] Error:", error);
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
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const t = await getTranslations("Validations");
    const contactSchemas = getContactSchemas(t);
    const parsed = contactSchemas.updateStatus.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid input",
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
    console.error("[updateContactSubmission] Error:", error);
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
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    await db.delete(contactSubmissions).where(eq(contactSubmissions.id, id));

    revalidatePath("/super-admin/contacts");

    return { success: true };
  } catch (error) {
    captureError(error, "deleteContactSubmission");
    console.error("[deleteContactSubmission] Error:", error);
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
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(contactSubmissions)
      .where(eq(contactSubmissions.status, "new"));

    return { success: true, data: result[0]?.count || 0 };
  } catch (error) {
    captureError(error, "getNewContactCount");
    console.error("[getNewContactCount] Error:", error);
    const t = await getTranslations("Common.serverErrors");
    return { success: false, error: t("generic") };
  }
}

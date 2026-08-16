/**
 * =============================================================================
 * SUPPORT TICKETS
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

/**
 * =============================================================================
 * SUPPORT TICKET SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for support ticket management.
 * Includes ticket CRUD, replies, and AI conversation escalation.
 *
 * USAGE:
 * ```ts
 * import { createTicket, replyToTicket, escalateAiConversation } from "@/app/actions/support-tickets";
 *
 * // Create a ticket
 * const result = await createTicket({ subject: "Help needed", description: "..." });
 *
 * // Escalate AI conversation to ticket
 * const result = await escalateAiConversation({ conversationId: "..." });
 * ```
 * =============================================================================
 */

import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import {
  supportTickets,
  ticketReplies,
  aiConversations,
  aiMessages,
  profiles,
  SupportAttachment,
} from "@/lib/db/schema";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logActivity } from "@/lib/activity";
import { eq, desc, and, isNull, ilike, or, isNotNull } from "drizzle-orm";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { z } from "zod";
import { getTicketSchemas } from "@/lib/validations";
import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";
import type {
  CreateTicketInput,
  UpdateTicketInput,
  ReplyTicketInput,
  EscalateTicketInput,
} from "@/lib/validations";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { isSupportTicketsEnabled } from "@/lib/config/app";
import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/config/cache";

// =============================================================================
// UTILS
// =============================================================================

/**
 * Generate a random 10-digit numeric ID for support tickets.
 */
function generateTicketId(): string {
  return Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join(
    "",
  );
}

const ticketIdSchema = z.string().trim().min(1);

function revalidateTicketViews(ticketId?: string) {
  revalidatePath("/dashboard/tickets");
  revalidatePath("/super-admin/tickets");
  if (ticketId) {
    revalidatePath(`/dashboard/tickets/${ticketId}`);
    revalidatePath(`/super-admin/tickets/${ticketId}`);
  }
  revalidateTag(CACHE_TAGS.dashboard, "max");
}

// =============================================================================
// CREATE TICKET
// =============================================================================

/**
 * Create a new support ticket.
 */
export async function createTicket(
  input: CreateTicketInput,
): Promise<ActionResult<{ id: string }>> {
  if (!isSupportTicketsEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  const t = await getTranslations("Validations");
  const t_support = await getTranslations("Support.serverActions");
  try {
    // Validate input
    const ticketSchemas = getTicketSchemas(t);
    const parsed = ticketSchemas.create.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || t_support("invalidInput"),
      };
    }

    // Get authenticated user
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    const {
      subject,
      description,
      priority,
      category,
      aiConversationId,
      attachments,
    } = parsed.data;

    // Generate 10-digit ID
    const ticketId = generateTicketId();

    // -------------------------------------------------------------------------
    // Impersonation Support
    // -------------------------------------------------------------------------
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Create ticket
    const [ticket] = await db
      .insert(supportTickets)
      .values({
        id: ticketId,
        userId: effectiveUserId,
        subject,
        description,
        priority,
        category,
        aiConversationId: aiConversationId || null,
        attachments: attachments || [],
      })
      .returning({ id: supportTickets.id });

    // Log activity
    await logActivity({
      userId: user.id,
      action: "ticket_created",
      description: `Created support ticket: ${subject}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "ticket_created",
        description: `Support ticket created by administrator`,
      });
    }

    return { success: true, data: { id: ticket.id } };
  } catch (error) {
    captureError(error, "createTicket");
    log.error("[createTicket] Error:", error);
    return { success: false, error: t_support("createError") };
  }
}

// =============================================================================
// GET TICKETS
// =============================================================================

/**
 * Get tickets for current user (or all tickets for admins).
 */
export async function getTickets(filters?: {
  status?: string;
  priority?: string;
  category?: string;
  search?: string;
  archived?: boolean;
}): Promise<
  ActionResult<
    Array<{
      id: string;
      subject: string;
      status: string | null;
      priority: string | null;
      category: string | null;
      createdAt: Date | null;
      archivedAt: Date | null;
      user?: { email: string; fullName: string | null };
    }>
  >
> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Check if admin
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";

    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Build base query
    const baseQuery = db
      .select({
        id: supportTickets.id,
        subject: supportTickets.subject,
        status: supportTickets.status,
        priority: supportTickets.priority,
        category: supportTickets.category,
        createdAt: supportTickets.createdAt,
        archivedAt: supportTickets.archivedAt,
        userEmail: profiles.email,
        userFullName: profiles.fullName,
      })
      .from(supportTickets)
      .leftJoin(profiles, eq(supportTickets.userId, profiles.id));

    // Apply filtering and search
    const whereConditions = [];

    // Base scoping: users see only their own, admins see all
    if (!isAdmin) {
      whereConditions.push(eq(supportTickets.userId, effectiveUserId));
    }

    // Archived status filter
    if (filters?.archived) {
      whereConditions.push(isNotNull(supportTickets.archivedAt));
    } else {
      whereConditions.push(isNull(supportTickets.archivedAt));
    }

    // Enum-based filters
    if (filters?.status)
      whereConditions.push(eq(supportTickets.status, filters.status));
    if (filters?.priority)
      whereConditions.push(eq(supportTickets.priority, filters.priority));
    if (filters?.category)
      whereConditions.push(eq(supportTickets.category, filters.category));

    // Global Search (Subject, User Name, Ticket ID)
    if (filters?.search) {
      const searchPattern = `%${filters.search}%`;
      whereConditions.push(
        or(
          ilike(supportTickets.subject, searchPattern),
          ilike(supportTickets.id, searchPattern),
          ilike(profiles.fullName, searchPattern),
          ilike(profiles.email, searchPattern),
        ),
      );
    }

    const tickets = await baseQuery
      .where(and(...whereConditions))
      .orderBy(desc(supportTickets.createdAt))
      .limit(100);

    return {
      success: true,
      data: tickets.map((t) => ({
        id: t.id,
        subject: t.subject,
        status: t.status,
        priority: t.priority,
        category: t.category,
        createdAt: t.createdAt,
        archivedAt: t.archivedAt,
        ...(isAdmin && {
          user: { email: t.userEmail || "", fullName: t.userFullName },
        }),
      })),
    };
  } catch (error) {
    captureError(error, "getTickets");
    log.error("[getTickets] Error:", error);
    return { success: false, error: t_support("fetchError") };
  }
}

// =============================================================================
// GET TICKET BY ID
// =============================================================================

/**
 * Get a single ticket with replies.
 */
export async function getTicketById(ticketId: string): Promise<
  ActionResult<{
    ticket: {
      id: string;
      subject: string;
      description: string;
      status: string | null;
      priority: string | null;
      category: string | null;
      createdAt: Date | null;
      user: {
        email: string;
        fullName: string | null;
        role: string;
        avatarUrl?: string | null;
      };
      attachments: Array<SupportAttachment> | null;
    };
    replies: Array<{
      id: string;
      content: string;
      isInternal: boolean | null;
      createdAt: Date | null | string;
      user: {
        email: string;
        fullName: string | null;
        role: string;
        avatarUrl?: string | null;
      };
      attachments: Array<SupportAttachment> | null;
    }>;
  }>
> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    // Validate ticketId format
    const idResult = z.string().safeParse(ticketId);
    if (!idResult.success) {
      return { success: false, error: t_support("invalidInput") };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Check if admin
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";

    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Get ticket
    const [ticket] = await db
      .select({
        id: supportTickets.id,
        subject: supportTickets.subject,
        description: supportTickets.description,
        status: supportTickets.status,
        priority: supportTickets.priority,
        category: supportTickets.category,
        createdAt: supportTickets.createdAt,
        userId: supportTickets.userId,
        userEmail: profiles.email,
        userFullName: profiles.fullName,
        userRole: profiles.role,
        userAvatarUrl: profiles.avatarUrl,
        attachments: supportTickets.attachments,
      })
      .from(supportTickets)
      .leftJoin(profiles, eq(supportTickets.userId, profiles.id))
      .where(eq(supportTickets.id, ticketId))
      .limit(1);

    if (!ticket) {
      return { success: false, error: t_support("notFound") };
    }

    // Check access
    if (!isAdmin && ticket.userId !== effectiveUserId) {
      return { success: false, error: t_support("accessDenied") };
    }

    // Get replies (filter internal for non-admins)
    const repliesQuery = db
      .select({
        id: ticketReplies.id,
        content: ticketReplies.content,
        isInternal: ticketReplies.isInternal,
        createdAt: ticketReplies.createdAt,
        userEmail: profiles.email,
        userFullName: profiles.fullName,
        userRole: profiles.role,
        userAvatarUrl: profiles.avatarUrl,
        attachments: ticketReplies.attachments,
      })
      .from(ticketReplies)
      .leftJoin(profiles, eq(ticketReplies.userId, profiles.id))
      .where(
        isAdmin
          ? eq(ticketReplies.ticketId, ticketId)
          : and(
              eq(ticketReplies.ticketId, ticketId),
              eq(ticketReplies.isInternal, false),
            ),
      )
      .orderBy(ticketReplies.createdAt);

    const replies = await repliesQuery;

    return {
      success: true,
      data: {
        ticket: {
          id: ticket.id,
          subject: ticket.subject,
          description: ticket.description,
          status: ticket.status,
          priority: ticket.priority,
          category: ticket.category,
          createdAt: ticket.createdAt,
          user: {
            email: ticket.userEmail || "",
            fullName: ticket.userFullName,
            role: ticket.userRole || "user",
            avatarUrl: ticket.userAvatarUrl,
          },
          attachments: (ticket.attachments as Array<SupportAttachment>) || [],
        },
        replies: replies.map((r) => ({
          id: r.id,
          content: r.content,
          isInternal: r.isInternal,
          createdAt: r.createdAt,
          user: {
            email: r.userEmail || "",
            fullName: r.userFullName,
            role: r.userRole || "user",
            avatarUrl: r.userAvatarUrl,
          },
          attachments: (r.attachments as Array<SupportAttachment>) || [],
        })),
      },
    };
  } catch (error) {
    captureError(error, "getTicketById");
    log.error("[getTicketById] Error:", error);
    return { success: false, error: t_support("fetchSingleError") };
  }
}

// =============================================================================
// UPDATE TICKET (ADMIN)
// =============================================================================

/**
 * Update ticket status, priority, or assignment (admin only).
 */
export async function updateTicket(
  input: UpdateTicketInput,
): Promise<ActionResult<void>> {
  const t = await getTranslations("Validations");
  const t_support = await getTranslations("Support.serverActions");
  const tServerErrors = await getTranslations("serverErrors");
  try {
    const ticketSchemas = getTicketSchemas(t);
    const parsed = ticketSchemas.update.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || t_support("invalidInput"),
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    const effectiveUserId = await getEffectiveUserId(user.id);

    // Fetch ticket to verify ownership
    const [ticket] = await db
      .select({ userId: supportTickets.userId })
      .from(supportTickets)
      .where(eq(supportTickets.id, parsed.data.id))
      .limit(1);

    if (!ticket) {
      return { success: false, error: t_support("notFound") };
    }

    // Verify admin
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";
    const isOwner = ticket.userId === user.id;

    if (!isAdmin && !isOwner) {
      return { success: false, error: t_support("accessDenied") };
    }

    const { id, status, priority, assignedTo } = parsed.data;

    // Permissions logic
    if (!isAdmin) {
      // Non-admins can ONLY change status to resolved or closed
      if (priority !== undefined || assignedTo !== undefined) {
        return { success: false, error: tServerErrors("adminRequired") };
      }
      if (
        status !== undefined &&
        status !== "resolved" &&
        status !== "closed"
      ) {
        return { success: false, error: tServerErrors("adminRequired") };
      }
    }

    // Build update object
    const updates: Record<string, unknown> = {};
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (status === "resolved") updates.resolvedAt = new Date();

    if (Object.keys(updates).length === 0) {
      return { success: false, error: t_support("noUpdates") };
    }

    await db
      .update(supportTickets)
      .set(updates)
      .where(eq(supportTickets.id, id));

    revalidateTicketViews(id);

    // Log activity
    await logActivity({
      userId: user.id,
      action: "ticket_updated",
      description: `Updated ticket ${id}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        ...updates,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "ticket_updated",
        description: `Ticket updated by administrator`,
      });
    }

    return { success: true, data: undefined };
  } catch (error) {
    captureError(error, "updateTicket");
    log.error("[updateTicket] Error:", error);
    return { success: false, error: t_support("updateError") };
  }
}

// =============================================================================
// CLOSE TICKET
// =============================================================================

/**
 * Close a ticket. Users can close their own tickets; admins can close any.
 */
export async function closeTicket(
  ticketId: string,
): Promise<ActionResult<void>> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    const idResult = ticketIdSchema.safeParse(ticketId);
    if (!idResult.success) {
      return { success: false, error: t_support("invalidInput") };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Check role
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Verify access
    const [ticket] = await db
      .select({ userId: supportTickets.userId })
      .from(supportTickets)
      .where(eq(supportTickets.id, ticketId))
      .limit(1);

    if (!ticket) {
      return { success: false, error: t_support("notFound") };
    }

    if (!isAdmin && ticket.userId !== effectiveUserId) {
      return { success: false, error: t_support("accessDenied") };
    }

    await db
      .update(supportTickets)
      .set({ status: "closed", resolvedAt: new Date(), updatedAt: new Date() })
      .where(eq(supportTickets.id, ticketId));

    revalidateTicketViews(ticketId);

    await logActivity({
      userId: user.id,
      action: "ticket_closed",
      description: `Closed ticket ${ticketId}`,
    });

    return { success: true, data: undefined };
  } catch (error) {
    captureError(error, "closeTicket");
    log.error("[closeTicket] Error:", error);
    return { success: false, error: t_support("updateError") };
  }
}

// =============================================================================
// ARCHIVE TICKET (SOFT-DELETE)
// =============================================================================

/**
 * Archive a ticket (soft-delete). Users can archive their own; admins can archive any.
 */
export async function archiveTicket(
  ticketId: string,
): Promise<ActionResult<void>> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    const idResult = ticketIdSchema.safeParse(ticketId);
    if (!idResult.success) {
      return { success: false, error: t_support("invalidInput") };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Check role
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Verify access
    const [ticket] = await db
      .select({ userId: supportTickets.userId })
      .from(supportTickets)
      .where(eq(supportTickets.id, ticketId))
      .limit(1);

    if (!ticket) {
      return { success: false, error: t_support("notFound") };
    }

    if (!isAdmin && ticket.userId !== effectiveUserId) {
      return { success: false, error: t_support("accessDenied") };
    }

    await db
      .update(supportTickets)
      .set({ archivedAt: new Date(), updatedAt: new Date() })
      .where(eq(supportTickets.id, ticketId));

    revalidateTicketViews(ticketId);

    await logActivity({
      userId: user.id,
      action: "ticket_archived",
      description: `Archived ticket ${ticketId}`,
    });

    return { success: true, data: undefined };
  } catch (error) {
    captureError(error, "archiveTicket");
    log.error("[archiveTicket] Error:", error);
    return { success: false, error: t_support("deleteError") };
  }
}

// =============================================================================
// UNARCHIVE TICKET
// =============================================================================

/**
 * Unarchive a ticket. Users can unarchive their own; admins can unarchive any.
 */
export async function unarchiveTicket(
  ticketId: string,
): Promise<ActionResult<void>> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    const idResult = ticketIdSchema.safeParse(ticketId);
    if (!idResult.success) {
      return { success: false, error: t_support("invalidInput") };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Check role
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Verify access
    const [ticket] = await db
      .select({ userId: supportTickets.userId })
      .from(supportTickets)
      .where(eq(supportTickets.id, ticketId))
      .limit(1);

    if (!ticket) {
      return { success: false, error: t_support("notFound") };
    }

    if (!isAdmin && ticket.userId !== effectiveUserId) {
      return { success: false, error: t_support("accessDenied") };
    }

    await db
      .update(supportTickets)
      .set({ archivedAt: null, updatedAt: new Date() })
      .where(eq(supportTickets.id, ticketId));

    revalidateTicketViews(ticketId);

    await logActivity({
      userId: user.id,
      action: "ticket_unarchived",
      description: `Unarchived ticket ${ticketId}`,
    });

    return { success: true, data: undefined };
  } catch (error) {
    captureError(error, "unarchiveTicket");
    log.error("[unarchiveTicket] Error:", error);
    return { success: false, error: t_support("updateError") };
  }
}

// =============================================================================
// DELETE TICKET (PERMANENT)
// =============================================================================

/**
 * Permanently delete a ticket. Admins only? Or users too?
 * Usually, permanent deletion is restricted to admins or only allowed for archived tickets.
 * Based on request, we'll allow it for archived tickets.
 */
export async function deleteTicket(
  ticketId: string,
): Promise<ActionResult<void>> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    const idResult = ticketIdSchema.safeParse(ticketId);
    if (!idResult.success) {
      return { success: false, error: t_support("invalidInput") };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Check role
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Verify access and archived status
    const [ticket] = await db
      .select({ userId: supportTickets.userId, archivedAt: supportTickets.archivedAt })
      .from(supportTickets)
      .where(eq(supportTickets.id, ticketId))
      .limit(1);

    if (!ticket) {
      return { success: false, error: t_support("notFound") };
    }

    // Security: Only allow deleting if it's archived (as per request)
    if (!ticket.archivedAt) {
      return { success: false, error: t_support("archiveRequiredForDelete") || "Ticket must be archived before deletion." };
    }

    if (!isAdmin && ticket.userId !== effectiveUserId) {
      return { success: false, error: t_support("accessDenied") };
    }

    // Hard delete
    await db.delete(supportTickets).where(eq(supportTickets.id, ticketId));

    revalidateTicketViews(ticketId);

    await logActivity({
      userId: user.id,
      action: "ticket_deleted_permanent",
      description: `Permanently deleted ticket ${ticketId}`,
    });

    return { success: true, data: undefined };
  } catch (error) {
    captureError(error, "deleteTicket");
    log.error("[deleteTicket] Error:", error);
    return { success: false, error: t_support("deleteError") };
  }
}

// =============================================================================
// REPLY TO TICKET
// =============================================================================

/**
 * Add a reply to a ticket.
 */
export async function replyToTicket(
  input: ReplyTicketInput,
): Promise<ActionResult<{ id: string }>> {
  const t = await getTranslations("Validations");
  const t_support = await getTranslations("Support.serverActions");
  try {
    const ticketSchemas = getTicketSchemas(t);
    const parsed = ticketSchemas.reply.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || t_support("invalidInput"),
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    const { ticketId, content, isInternal, attachments } = parsed.data;

    // Check if admin for internal notes
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";

    // Only admins can post internal notes
    if (isInternal && !isAdmin) {
      return {
        success: false,
        error: t_support("adminInternalNotes"),
      };
    }

    // Verify access to ticket
    const [ticket] = await db
      .select({ userId: supportTickets.userId })
      .from(supportTickets)
      .where(eq(supportTickets.id, ticketId))
      .limit(1);

    if (!ticket) {
      return { success: false, error: t_support("notFound") };
    }

    const effectiveUserId = await getEffectiveUserId(user.id);

    if (!isAdmin && ticket.userId !== effectiveUserId) {
      return { success: false, error: t_support("accessDenied") };
    }

    // Create reply
    const [reply] = await db
      .insert(ticketReplies)
      .values({
        ticketId,
        userId: effectiveUserId, // Associate reply with effective user
        content,
        isInternal: isInternal || false,
        attachments: attachments || [],
      })
      .returning({ id: ticketReplies.id });

    // Log activity
    await logActivity({
      userId: user.id,
      action: "ticket_created", // Or a more specific action if available
      description: `Replied to ticket ${ticketId}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    return { success: true, data: { id: reply.id } };
  } catch (error) {
    captureError(error, "replyToTicket");
    return { success: false, error: t_support("replyError") };
  }
}

// =============================================================================
// ESCALATE AI CONVERSATION
// =============================================================================

/**
 * Escalate an AI conversation to a support ticket.
 */
export async function escalateAiConversation(
  input: EscalateTicketInput,
): Promise<ActionResult<{ ticketId: string }>> {
  const t = await getTranslations("Validations");
  const t_support = await getTranslations("Support.serverActions");
  try {
    const ticketSchemas = getTicketSchemas(t);
    const parsed = ticketSchemas.escalate.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || t_support("invalidInput"),
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    const { conversationId, subject, additionalContext } = parsed.data;

    // Get AI conversation (select only needed fields)
    const [conversation] = await db
      .select({
        id: aiConversations.id,
        userId: aiConversations.userId,
        title: aiConversations.title,
      })
      .from(aiConversations)
      .where(eq(aiConversations.id, conversationId))
      .limit(1);

    if (!conversation) {
      return { success: false, error: t_support("conversationNotFound") };
    }

    if (conversation.userId !== user.id) {
      return { success: false, error: t_support("accessDenied") };
    }

    // Get recent messages for context
    const messages = await db
      .select({ role: aiMessages.role, content: aiMessages.content })
      .from(aiMessages)
      .where(eq(aiMessages.conversationId, conversationId))
      .orderBy(desc(aiMessages.createdAt))
      .limit(10);

    // Build description from conversation
    const conversationContext = messages
      .reverse()
      .map((m) => `${m.role === "user" ? "User" : "AI"}: ${m.content}`)
      .join("\n\n");

    const description = [
      additionalContext && `**Additional Context:**\n${additionalContext}`,
      `**AI Conversation History:**\n${conversationContext}`,
    ]
      .filter(Boolean)
      .join("\n\n---\n\n");

    // Generate ticket ID
    const ticketId = generateTicketId();

    // Create ticket
    const [ticket] = await db
      .insert(supportTickets)
      .values({
        id: ticketId,
        userId: user.id,
        subject: subject || conversation.title || t_support("escalatedFromAi"),
        description,
        priority: "normal",
        category: "general",
        aiConversationId: conversationId,
      })
      .returning({ id: supportTickets.id });

    // Update conversation status
    await db
      .update(aiConversations)
      .set({ status: "escalated" })
      .where(eq(aiConversations.id, conversationId));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "ticket_escalated",
      description: `Escalated AI conversation to ticket`,
    });

    return { success: true, data: { ticketId: ticket.id } };
  } catch (error) {
    captureError(error, "escalateAiConversation");
    return { success: false, error: t_support("escalateError") };
  }
}

// =============================================================================
// DELETE AI CONVERSATION
// =============================================================================

/**
 * Delete an AI conversation and all its messages.
 * Only the owner of the conversation can delete it.
 */
export async function deleteAiConversation(
  conversationId: string,
): Promise<ActionResult<void>> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    // Validate conversationId format
    const idResult = z.uuid().safeParse(conversationId);
    if (!idResult.success) {
      return { success: false, error: t_support("invalidInput") };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Verify ownership of the conversation
    const [conversation] = await db
      .select({ userId: aiConversations.userId })
      .from(aiConversations)
      .where(eq(aiConversations.id, conversationId))
      .limit(1);

    if (!conversation) {
      return { success: false, error: t_support("conversationNotFound") };
    }

    if (conversation.userId !== user.id) {
      return { success: false, error: t_support("accessDenied") };
    }

    // Delete all messages first (foreign key constraint)
    await db
      .delete(aiMessages)
      .where(eq(aiMessages.conversationId, conversationId));

    // Delete the conversation
    await db
      .delete(aiConversations)
      .where(eq(aiConversations.id, conversationId));

    return { success: true, data: undefined };
  } catch (error) {
    captureError(error, "deleteAiConversation");
    return { success: false, error: t_support("deleteConversationError") };
  }
}

// =============================================================================
// GET OR CREATE WIDGET CONVERSATION
// =============================================================================

/**
 * Get the user's active widget conversation or create a new one.
 * Used by the ChatWidget component to maintain a single active chat session.
 */
export async function getOrCreateWidgetConversation(): Promise<
  ActionResult<{
    ticketId: string;
    replies: Array<{
      id: string;
      content: string;
      isStaff: boolean;
      createdAt: Date | null;
      userFullName: string | null;
    }>;
  }>
> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Try to find an existing open chat ticket
    const [existingTicket] = await db
      .select({ id: supportTickets.id })
      .from(supportTickets)
      .where(
        and(
          eq(supportTickets.userId, user.id),
          eq(supportTickets.status, "open"),
          eq(supportTickets.category, "general"),
        ),
      )
      .orderBy(desc(supportTickets.createdAt))
      .limit(1);

    let ticketId: string;

    if (existingTicket) {
      ticketId = existingTicket.id;
    } else {
      // Generate ticket ID
      const ticketId_new = generateTicketId();

      // Create a new chat ticket
      const [newTicket] = await db
        .insert(supportTickets)
        .values({
          id: ticketId_new,
          userId: user.id,
          subject: t_support("chatSubject"),
          description: t_support("chatDescription"),
          priority: "normal",
          category: "general",
        })
        .returning({ id: supportTickets.id });

      ticketId = newTicket.id;

      // Log activity
      await logActivity({
        userId: user.id,
        action: "widget_chat_started",
        description: "Started a new support chat from widget",
      });
    }

    // Fetch replies for this ticket
    const replies = await db
      .select({
        id: ticketReplies.id,
        content: ticketReplies.content,
        isInternal: ticketReplies.isInternal,
        createdAt: ticketReplies.createdAt,
        userId: ticketReplies.userId,
        userFullName: profiles.fullName,
        userRole: profiles.role,
      })
      .from(ticketReplies)
      .leftJoin(profiles, eq(ticketReplies.userId, profiles.id))
      .where(
        and(
          eq(ticketReplies.ticketId, ticketId),
          eq(ticketReplies.isInternal, false),
        ),
      )
      .orderBy(ticketReplies.createdAt);

    return {
      success: true,
      data: {
        ticketId,
        replies: replies.map((r) => ({
          id: r.id,
          content: r.content,
          isStaff: r.userRole === "super-admin",
          createdAt: r.createdAt,
          userFullName: r.userFullName,
        })),
      },
    };
  } catch (error) {
    captureError(error, "getOrCreateWidgetConversation");
    log.error("[getOrCreateWidgetConversation] Error:", error);
    return { success: false, error: t_support("loadConversationError") };
  }
}

// =============================================================================
// GET ATTACHMENT SIGNED URL
// =============================================================================

/**
 * Generate a temporary signed URL for a private attachment.
 * Checks if the user is the owner of the ticket or a super-admin.
 */
export async function getAttachmentSignedUrl(
  ticketId: string,
  path: string,
): Promise<ActionResult<{ url: string }>> {
  const t_support = await getTranslations("Support.serverActions");
  try {
    // Sanitize path: Strip bucket prefix if accidentally included
    const sanitizedPath = path.replace(/^support-attachments\//, "");

    // Validate ticketId format
    const idResult = z.string().safeParse(ticketId);
    if (!idResult.success) {
      return { success: false, error: t_support("invalidInput") };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: t_support("unauthorized") };
    }

    // Check if admin
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile?.role === "super-admin";

    // Verify access to ticket
    const [ticket] = await db
      .select({ userId: supportTickets.userId })
      .from(supportTickets)
      .where(eq(supportTickets.id, ticketId))
      .limit(1);

    if (!ticket) {
      return { success: false, error: t_support("notFound") };
    }

    if (!isAdmin && ticket.userId !== user.id) {
      return { success: false, error: t_support("accessDenied") };
    }

    // Generate signed URL via Admin client (bypasses bucket privacy)
    // The URL is valid for 60 seconds
    const admin = getSupabaseAdmin();

    const { data, error } = await admin.storage
      .from("support-attachments")
      .createSignedUrl(sanitizedPath, 60);

    if (error || !data?.signedUrl) {
      log.error("[getAttachmentSignedUrl] Storage error:", error);
      // Fallback: Check if bucket exists
      const { data: bucketData } = await admin.storage.getBucket(
        "support-attachments",
      );
      if (!bucketData) {
        log.error(
          "[getAttachmentSignedUrl] Bucket 'support-attachments' missing or inaccessible",
        );
      }
      return { success: false, error: t_support("fetchError") };
    }

    return { success: true, data: { url: data.signedUrl } };
  } catch (error) {
    captureError(error, "getAttachmentSignedUrl");
    log.error("[getAttachmentSignedUrl] Error:", error);
    return { success: false, error: t_support("fetchError") };
  }
}

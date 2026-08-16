/**
 * =============================================================================
 * ADMIN SUPPORT TICKET DETAIL API
 * =============================================================================
 *
 * API route for admins to get a single ticket with all replies.
 *
 * GET /api/super-admin/support-tickets/[id]
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { db } from "@/lib/db";
import { supportTickets, ticketReplies, profiles } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { isSupportTicketsEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const idParamSchema = z.object({
  id: z.string().trim().min(1),
});

/**
 * Handles GET requests for admin support tickets [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSupportTicketsEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const tCommon = await getTranslations("serverErrors");

  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    // Verify admin access
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const parsedParams = idParamSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { error: tCommon("invalidRequest") },
        { status: 400 },
      );
    }

    // Get ticket with user profile in single query
    const [ticket] = await db
      .select({
        id: supportTickets.id,
        subject: supportTickets.subject,
        description: supportTickets.description,
        status: supportTickets.status,
        priority: supportTickets.priority,
        category: supportTickets.category,
        userId: supportTickets.userId,
        assignedTo: supportTickets.assignedTo,
        aiConversationId: supportTickets.aiConversationId,
        resolvedAt: supportTickets.resolvedAt,
        createdAt: supportTickets.createdAt,
        updatedAt: supportTickets.updatedAt,
        // User profile via JOIN
        userFullName: profiles.fullName,
        userEmail: profiles.email,
      })
      .from(supportTickets)
      .leftJoin(profiles, eq(supportTickets.userId, profiles.id))
      .where(eq(supportTickets.id, parsedParams.data.id));

    if (!ticket) {
      return NextResponse.json(
        { error: tCommon("ticketNotFound") },
        { status: 404 },
      );
    }

    // Get replies with user info in single query (JOIN instead of N+1)
    const replies = await db
      .select({
        id: ticketReplies.id,
        content: ticketReplies.content,
        is_staff: ticketReplies.isInternal,
        created_at: ticketReplies.createdAt,
        // User via JOIN (avoids N+1)
        user_full_name: profiles.fullName,
        user_email: profiles.email,
      })
      .from(ticketReplies)
      .leftJoin(profiles, eq(ticketReplies.userId, profiles.id))
      .where(eq(ticketReplies.ticketId, parsedParams.data.id))
      .orderBy(asc(ticketReplies.createdAt));

    // Transform replies to expected shape
    const enrichedReplies = replies.map((reply) => ({
      id: reply.id,
      content: reply.content,
      is_staff: reply.is_staff,
      created_at: reply.created_at,
      user: reply.user_email
        ? { full_name: reply.user_full_name, email: reply.user_email }
        : null,
    }));

    return NextResponse.json({
      id: ticket.id,
      subject: ticket.subject,
      description: ticket.description,
      status: ticket.status,
      priority: ticket.priority,
      category: ticket.category,
      userId: ticket.userId,
      assignedTo: ticket.assignedTo,
      aiConversationId: ticket.aiConversationId,
      resolvedAt: ticket.resolvedAt,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
      profiles: ticket.userEmail
        ? { full_name: ticket.userFullName, email: ticket.userEmail }
        : null,
      replies: enrichedReplies,
    });
  } catch (error) {
    log.error("[Admin Ticket Detail] Error:", error);
    captureError(error, "admin_ticket_detail_fetch_failed");
    return NextResponse.json(
      { error: tCommon("fetchTicketFailed") },
      { status: 500 },
    );
  }
}

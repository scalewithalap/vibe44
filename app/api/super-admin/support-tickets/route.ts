/**
 * =============================================================================
 * ADMIN SUPPORT TICKETS API
 * =============================================================================
 *
 * API route for admins to list all support tickets.
 *
 * GET /api/super-admin/support-tickets
 * Query params: status, priority, limit, offset
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { db } from "@/lib/db";
import { supportTickets, profiles } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { isSupportTicketsEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { parsePaginationQuery } from "@/lib/validations/query";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

const statusSchema = z
  .enum(["open", "in_progress", "waiting", "resolved", "closed"])
  .optional();
const prioritySchema = z.enum(["low", "normal", "high", "urgent"]).optional();

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for admin support tickets.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

  if (!isSupportTicketsEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const tAdmin = await getTranslations("SuperAdmin.serverActions");
  const tCommon = await getTranslations("serverErrors");

  try {
    // Verify admin access
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    // Parse query params
    const { searchParams } = new URL(request.url);
    const statusRaw = searchParams.get("status") || undefined;
    const priorityRaw = searchParams.get("priority") || undefined;
    const pagination = parsePaginationQuery(searchParams, {
      defaultLimit: 50,
      maxLimit: 100,
    });
    if (!pagination.success) {
      return NextResponse.json(
        { error: tCommon("invalidRequest") },
        { status: 400 },
      );
    }
    const { limit, offset } = pagination.data;

    // Validate enum values
    const statusParsed = statusSchema.safeParse(statusRaw);
    if (!statusParsed.success && statusRaw) {
      return NextResponse.json(
        { error: "Invalid status filter" },
        { status: 400 },
      );
    }
    const priorityParsed = prioritySchema.safeParse(priorityRaw);
    if (!priorityParsed.success && priorityRaw) {
      return NextResponse.json(
        { error: "Invalid priority filter" },
        { status: 400 },
      );
    }
    const status = statusParsed.data;
    const priority = priorityParsed.data;

    // Build base query with JOIN to avoid N+1
    const baseQuery = db
      .select({
        id: supportTickets.id,
        subject: supportTickets.subject,
        description: supportTickets.description,
        status: supportTickets.status,
        priority: supportTickets.priority,
        category: supportTickets.category,
        user_id: supportTickets.userId,
        assigned_to: supportTickets.assignedTo,
        created_at: supportTickets.createdAt,
        updated_at: supportTickets.updatedAt,
        // User profile via JOIN (avoids N+1)
        user_full_name: profiles.fullName,
        user_email: profiles.email,
      })
      .from(supportTickets)
      .leftJoin(profiles, eq(supportTickets.userId, profiles.id))
      .orderBy(desc(supportTickets.createdAt))
      .limit(limit)
      .offset(offset);

    // Apply filters dynamically
    let tickets;
    if (status && priority) {
      tickets = await baseQuery.where(
        and(
          eq(supportTickets.status, status),
          eq(supportTickets.priority, priority),
        ),
      );
    } else if (status) {
      tickets = await baseQuery.where(eq(supportTickets.status, status));
    } else if (priority) {
      tickets = await baseQuery.where(eq(supportTickets.priority, priority));
    } else {
      tickets = await baseQuery;
    }

    // Transform to expected shape
    const enrichedTickets = tickets.map((ticket) => ({
      id: ticket.id,
      subject: ticket.subject,
      description: ticket.description,
      status: ticket.status,
      priority: ticket.priority,
      category: ticket.category,
      user_id: ticket.user_id,
      assigned_to: ticket.assigned_to,
      created_at: ticket.created_at,
      updated_at: ticket.updated_at,
      profiles: ticket.user_email
        ? { full_name: ticket.user_full_name, email: ticket.user_email }
        : null,
    }));

    return NextResponse.json(enrichedTickets);
  } catch (error) {
    log.error("[Admin Support Tickets] Error:", error);
    captureError(error, "admin_support_tickets_fetch_failed");
    return NextResponse.json(
      { error: tAdmin("fetchTicketsError") }, // Fallback to avoid breaking catch. Use tAdmin("fetchTicketsError") if available.
      { status: 500 },
    );
  }
}

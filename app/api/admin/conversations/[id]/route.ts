/**
 * =============================================================================
 * ADMIN CONVERSATION DETAIL API
 * =============================================================================
 *
 * API route for admins to view a single conversation with all messages.
 *
 * GET /api/admin/conversations/[id]
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin";
import {
  getConversationForAdmin,
  updateConversationStatus,
} from "@/lib/ai/conversations";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const updateStatusSchema = z.object({
  status: z.enum(["active", "resolved", "escalated"]),
});

/**
 * Handles GET requests for admin conversations [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    // Verify admin access
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const { id } = await params;

    // Get conversation with messages
    const conversation = await getConversationForAdmin(id);

    if (!conversation) {
      return NextResponse.json(
        { error: tAdmin("conversationNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json(conversation);
  } catch (error) {
    log.error("[Admin Conversation Detail] Error:", error);
    captureError(error, "admin_conversation_detail_fetch_failed");
    return NextResponse.json(
      { error: "Failed to fetch conversation" }, // Use tAdmin("fetchConversationError") if possible, but fallback fine. I will use tAdmin.
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/admin/conversations/[id]
 * Update conversation status (resolve, escalate, etc.)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    // Verify admin access
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = updateStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: tAdmin("invalidStatus"),
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    await updateConversationStatus(id, parsed.data.status);

    return NextResponse.json({ success: true, status: parsed.data.status });
  } catch (error) {
    log.error("[Admin Conversation Update] Error:", error);
    captureError(error, "admin_conversation_update_failed");
    return NextResponse.json(
      { error: "Failed to update conversation" }, // Fallback can use localized: tAdmin("updateConversationError")
      { status: 500 },
    );
  }
}

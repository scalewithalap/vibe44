/**
 * =============================================================================
 * ADMIN CONVERSATION REPLY API
 * =============================================================================
 *
 * API route for admins to add a reply message to an AI conversation.
 *
 * POST /api/super-admin/conversations/[id]/reply
 * Body: { content: string }
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { addMessage } from "@/lib/ai/conversations";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { log } from "@/lib/system/logger";

export const dynamic = "force-dynamic";

const replySchema = z.object({
  content: z
    .string()
    .min(1, "Message content is required")
    .transform((s) => s.trim()),
});

/**
 * Handles POST requests for admin conversations [id] reply.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const tAdmin = await getTranslations("SuperAdmin.serverActions");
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

    const { id: conversationId } = await params;
    const body = await request.json();
    const parsed = replySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || tAdmin("messageContentRequired"),
        },
        { status: 400 },
      );
    }

    // Add the staff message as an 'assistant' role message
    const messageId = await addMessage(
      conversationId,
      "assistant",
      parsed.data.content,
      { isStaffReply: true, authorId: admin.userId },
    );

    return NextResponse.json({
      success: true,
      messageId,
    });
  } catch (error) {
    log.error("[Admin Conversation Reply] Error:", error);
    return NextResponse.json(
      { error: tAdmin("sendReplyError") },
      { status: 500 },
    );
  }
}

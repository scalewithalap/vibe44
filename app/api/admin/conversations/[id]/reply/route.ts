/**
 * =============================================================================
 * ADMIN CONVERSATION REPLY API
 * =============================================================================
 *
 * API route for admins to add a reply message to an AI conversation.
 *
 * POST /api/admin/conversations/[id]/reply
 * Body: { content: string }
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin";
import { addMessage } from "@/lib/ai/conversations";
import { z } from "zod";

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
  try {
    // Verify admin access
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id: conversationId } = await params;
    const body = await request.json();
    const parsed = replySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Message content is required",
        },
        { status: 400 },
      );
    }

    // Add the staff message as an 'assistant' role message
    const messageId = await addMessage(
      conversationId,
      "assistant",
      parsed.data.content,
      { isStaffReply: true, staffId: admin.id },
    );

    return NextResponse.json({
      success: true,
      messageId,
    });
  } catch (error) {
    console.error("[Admin Conversation Reply] Error:", error);
    return NextResponse.json(
      { error: "Failed to send reply" },
      { status: 500 },
    );
  }
}

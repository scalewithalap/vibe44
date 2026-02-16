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
    // Verify admin access
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    // Get conversation with messages
    const conversation = await getConversationForAdmin(id);

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(conversation);
  } catch (error) {
    console.error("[Admin Conversation Detail] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch conversation" },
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
    // Verify admin access
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !["active", "resolved", "escalated"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be: active, resolved, or escalated" },
        { status: 400 },
      );
    }

    await updateConversationStatus(id, status);

    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error("[Admin Conversation Update] Error:", error);
    return NextResponse.json(
      { error: "Failed to update conversation" },
      { status: 500 },
    );
  }
}

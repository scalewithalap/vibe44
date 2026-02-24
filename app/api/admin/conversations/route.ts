/**
 * =============================================================================
 * ADMIN CONVERSATIONS API
 * =============================================================================
 *
 * API route for admins to list all AI support conversations.
 *
 * GET /api/admin/conversations
 * Query params: status, limit, offset
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin";
import { getAllConversations } from "@/lib/ai/conversations";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for admin conversations.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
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
    const status = searchParams.get("status") || undefined;
    const limit = parseInt(searchParams.get("limit") || "50", 10);
    const offset = parseInt(searchParams.get("offset") || "0", 10);

    // Get conversations
    const result = await getAllConversations({ status, limit, offset });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[Admin Conversations] Error:", error);
    return NextResponse.json(
      { error: tAdmin("fetchConversationsError") },
      { status: 500 },
    );
  }
}

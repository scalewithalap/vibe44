/**
 * =============================================================================
 * ADMIN CONVERSATIONS API
 * =============================================================================
 *
 * API route for admins to list all AI support conversations.
 *
 * GET /api/super-admin/conversations
 * Query params: status, limit, offset
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { getAllConversations } from "@/lib/ai/conversations";
import { getTranslations } from "next-intl/server";
import { parsePaginationQuery } from "@/lib/validations/query";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { z } from "zod";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const statusSchema = z
  .enum(["active", "resolved", "escalated"])
  .optional();

/**
 * Handles GET requests for admin conversations.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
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

    // Parse query params
    const { searchParams } = new URL(request.url);
    const statusRaw = searchParams.get("status") || undefined;
    const statusParsed = statusSchema.safeParse(statusRaw);
    const pagination = parsePaginationQuery(searchParams, {
      defaultLimit: 50,
      maxLimit: 100,
    });
    if (!statusParsed.success || !pagination.success) {
      return NextResponse.json(
        { error: tCommon("invalidRequest") },
        { status: 400 },
      );
    }
    const { limit, offset } = pagination.data;

    // Get conversations
    const result = await getAllConversations({
      status: statusParsed.data,
      limit,
      offset,
    });

    return NextResponse.json(result);
  } catch (error) {
    log.error("[Admin Conversations] Error:", error);
    captureError(error, "admin_conversations_fetch_failed");
    return NextResponse.json(
      { error: tAdmin("fetchConversationsError") },
      { status: 500 },
    );
  }
}

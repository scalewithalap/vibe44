/**
 * =============================================================================
 * [TOKEN]
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { getInvitationByToken } from "@/app/actions/organization";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * =============================================================================
 * INVITATION DETAIL API
 * =============================================================================
 *
 * Retrieves invitation details by token.
 * Public endpoint used to display invitation info before acceptance.
 *
 * GET /api/invitations/[token]
 * =============================================================================
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

  const { token } = await params;

  if (!token || token.length > 255) {
    return NextResponse.json({ error: "Token is required" }, { status: 400 });
  }

  const result = await getInvitationByToken(token);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  return NextResponse.json(result.data);
}

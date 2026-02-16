/**
 * =============================================================================
 * [TOKEN]
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { getInvitationByToken } from "@/app/actions/organization";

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
  const { token } = await params;

  if (!token) {
    return NextResponse.json({ error: "Token is required" }, { status: 400 });
  }

  const result = await getInvitationByToken(token);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  return NextResponse.json(result.data);
}

/**
 * =============================================================================
 * ACCEPT
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { acceptInvitation } from "@/app/actions/organization";

/**
 * =============================================================================
 * INVITATION ACCEPT API
 * =============================================================================
 *
 * Accepts an organization invitation using a token.
 * Requires the user to be authenticated.
 *
 * POST /api/invitations/[token]/accept
 * =============================================================================
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;

  if (!token) {
    return NextResponse.json({ error: "Token is required" }, { status: 400 });
  }

  const result = await acceptInvitation(token);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}

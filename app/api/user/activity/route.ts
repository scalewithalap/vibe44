/**
 * =============================================================================
 * ACTIVITY
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { getUserActivityLogs } from "@/lib/activity";

/**
 * =============================================================================
 * USER ACTIVITY API
 * =============================================================================
 *
 * Retrieves the activity log history for the current user.
 *
 * GET /api/user/activity
 * =============================================================================
 */
export async function GET(request: Request) {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);

    const logs = await getUserActivityLogs(user.id, limit);

    // Format for frontend
    const formatted = logs.map((log) => ({
      id: log.id,
      action: log.action,
      description: log.description,
      metadata: log.metadata ? JSON.parse(log.metadata) : null,
      createdAt: log.createdAt,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Activity logs GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch activity logs" },
      { status: 500 },
    );
  }
}

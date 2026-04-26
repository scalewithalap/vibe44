/**
 * =============================================================================
 * ACTIVITY
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { getUserActivityLogs } from "@/lib/activity";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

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
export async function GET(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);

    const logs = await getUserActivityLogs(user.id, limit);

    // Format for frontend — safe JSON.parse with fallback
    const formatted = logs.map((log) => {
      let parsedMetadata = null;
      if (log.metadata) {
        try {
          const parsed = JSON.parse(log.metadata);
          // Only accept objects/arrays — reject primitives that parsed successfully
          parsedMetadata =
            typeof parsed === "object" && parsed !== null ? parsed : null;
        } catch {
          // Invalid JSON — return null instead of raw string to prevent
          // unexpected data types reaching the frontend
          parsedMetadata = null;
        }
      }
      return {
        id: log.id,
        action: log.action,
        description: log.description,
        metadata: parsedMetadata,
        createdAt: log.createdAt,
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    log.error("Activity logs GET error:", error);
    captureError(error, "get_activity_logs");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

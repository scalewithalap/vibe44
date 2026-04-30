/**
 * =============================================================================
 * ADMIN USERS API
 * =============================================================================
 *
 * API route for admins to list all users for management.
 *
 * GET /api/super-admin/users
 * Query params: search, limit, offset
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { ilike, or, desc } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { parsePaginationQuery } from "@/lib/validations/query";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for admin users.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tCommon = await getTranslations("serverErrors");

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
    const search = searchParams.get("search") || "";
    const pagination = parsePaginationQuery(searchParams, {
      defaultLimit: 50,
      maxLimit: 100,
    });
    if (!pagination.success) {
      return NextResponse.json(
        { error: tCommon("invalidRequest") },
        { status: 400 },
      );
    }
    const { limit, offset } = pagination.data;

    // Build query
    let query = db
      .select({
        id: profiles.id,
        email: profiles.email,
        full_name: profiles.fullName,
        avatar_url: profiles.avatarUrl,
        role: profiles.role,
        created_at: profiles.createdAt,
      })
      .from(profiles)
      .orderBy(desc(profiles.createdAt))
      .limit(limit)
      .offset(offset);

    // Add search filter if provided
    if (search) {
      // Escape SQL wildcard metacharacters to prevent injection
      const sanitized = search.replace(/[%_\\]/g, "\\$&");
      query = query.where(
        or(
          ilike(profiles.email, `%${sanitized}%`),
          ilike(profiles.fullName, `%${sanitized}%`),
        ),
      ) as typeof query;
    }

    const users = await query;

    return NextResponse.json(users);
  } catch (error) {
    log.error("[Admin Users] Error:", error);
    captureError(error, "admin_users_fetch_failed");
    return NextResponse.json(
      { error: "Failed to fetch users" }, // Fallback, simpler to keep hardcoded for generic catch-all if tAdmin fails? No, use tAdmin if possible.
      { status: 500 },
    );
  }
}

/**
 * =============================================================================
 * [ID]
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { isProjectsEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const uuidSchema = z.uuid();

const updateProjectSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(["active", "in_progress", "completed", "archived"]).optional(),
});

/**
 * =============================================================================
 * PROJECT DETAIL API
 * =============================================================================
 *
 * Manage a single project.
 *
 * DELETE - Delete a project
 * PATCH  - Update a project
 * =============================================================================
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isProjectsEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const { id } = await params;

    // Validate UUID format
    const parsed = uuidSchema.safeParse(id);
    if (!parsed.success) {
      return NextResponse.json({ error: t("invalidInput") }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    await db
      .delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, user.id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("Projects DELETE error:", error);
    captureError(error, "delete_project");
    return NextResponse.json({ error: t("deleteFailed") }, { status: 500 });
  }
}

// PATCH /api/projects/[id] - Update a project
/**
 * Handles PATCH requests for projects [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isProjectsEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const { id } = await params;

    // Validate UUID format
    const parsed = uuidSchema.safeParse(id);
    if (!parsed.success) {
      return NextResponse.json({ error: t("invalidInput") }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const body = await request.json();
    const updates = updateProjectSchema.parse(body);

    const [updated] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
      .returning({
        id: projects.id,
        userId: projects.userId,
        title: projects.title,
        description: projects.description,
        status: projects.status,
        updatedAt: projects.updatedAt,
      });

    if (!updated) {
      return NextResponse.json({ error: t("notFound") }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: t("invalidInput"), details: error.issues },
        { status: 400 },
      );
    }
    log.error("Projects PATCH error:", error);
    captureError(error, "update_project");
    return NextResponse.json({ error: t("updateFailed") }, { status: 500 });
  }
}

/**
 * =============================================================================
 * PROJECTS
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { projects, profiles } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { isProjectsEnabled } from "@/lib/config/app";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const projectSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  status: z.enum(["active", "in_progress", "completed", "archived"]).optional(),
});

/**
 * =============================================================================
 * PROJECTS API
 * =============================================================================
 *
 * Manage user projects.
 *
 * GET  - List user's projects
 * POST - Create a new project
 * =============================================================================
 */
export async function GET(request: NextRequest) {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

  if (!isProjectsEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const t = await getTranslations("Common.serverErrors");
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const userProjects = await db
      .select({
        id: projects.id,
        userId: projects.userId,
        title: projects.title,
        description: projects.description,
        status: projects.status,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(eq(projects.userId, user.id))
      .orderBy(projects.createdAt);

    return NextResponse.json(userProjects);
  } catch (error) {
    log.error("Projects GET error:", error);
    captureError(error, "get_projects");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

// POST /api/projects - Create a new project
/**
 * Handles POST requests for projects.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

  if (!isProjectsEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const t = await getTranslations("Common.serverErrors");
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, status } = projectSchema.parse(body);

    // -------------------------------------------------------------------------
    // Enforce tier-based project limit
    // -------------------------------------------------------------------------
    const [profile] = await db
      .select({ subscriptionTier: profiles.subscriptionTier })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const tier = profile?.subscriptionTier || getDefaultTierId();
    const tierConfig = getPricingTier(tier);
    const projectLimit = tierConfig?.limits?.projects ?? 3;

    if (projectLimit !== -1) {
      const [{ total }] = await db
        .select({ total: count() })
        .from(projects)
        .where(eq(projects.userId, user.id));

      if (total >= projectLimit) {
        return NextResponse.json(
          { error: "Project limit reached for your plan. Please upgrade." },
          { status: 403 },
        );
      }
    }

    const [newProject] = await db
      .insert(projects)
      .values({
        userId: user.id,
        title,
        description,
        status: status || "active",
      })
      .returning({
        id: projects.id,
        userId: projects.userId,
        title: projects.title,
        description: projects.description,
        status: projects.status,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      });

    return NextResponse.json(newProject, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: t("invalidInput"), details: error.issues },
        { status: 400 },
      );
    }
    log.error("Projects POST error:", error);
    captureError(error, "create_project");
    return NextResponse.json({ error: t("createFailed") }, { status: 500 });
  }
}

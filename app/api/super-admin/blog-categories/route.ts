/**
 * =============================================================================
 * ADMIN BLOG CATEGORIES API
 * =============================================================================
 *
 * API route for super-admins to list and create blog categories.
 *
 * GET  — List all categories
 * POST — Create a new category
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { db } from "@/lib/db";
import { blogCategories } from "@/lib/db/schema";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { isBlogEnabled } from "@/lib/config/app";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { log } from "@/lib/system/logger";

export const dynamic = "force-dynamic";

/** Feature gate — returns 404 when blog is disabled. */
function blogGuard() {
  if (!isBlogEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }
  return null;
}

const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100),
  icon: z.string().max(10).optional().default("📄"),
});

// GET /api/super-admin/blog-categories — List all categories
/**
 * Handles GET requests for admin blog categories.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

  const guarded = blogGuard();
  if (guarded) return guarded;

  try {
    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const categories = await db
      .select({
        id: blogCategories.id,
        name: blogCategories.name,
        slug: blogCategories.slug,
        icon: blogCategories.icon,
      })
      .from(blogCategories)
      .orderBy(asc(blogCategories.name));

    return NextResponse.json(categories);
  } catch (error) {
    log.error("Blog categories GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" }, // Fallback: tAdmin("fetchCategoriesError")
      { status: 500 },
    );
  }
}

// POST /api/super-admin/blog-categories — Create a new category
/**
 * Handles POST requests for admin blog categories.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

  const guarded = blogGuard();
  if (guarded) return guarded;

  try {
    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const body = await request.json();
    const parsed = createCategorySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest") },
        { status: 400 },
      );
    }

    const { name, slug, icon } = parsed.data;

    const [newCategory] = await db
      .insert(blogCategories)
      .values({
        name,
        slug,
        icon: icon || "📄",
      })
      .returning({ id: blogCategories.id, name: blogCategories.name, slug: blogCategories.slug, icon: blogCategories.icon });

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    log.error("Blog categories POST error:", error);
    return NextResponse.json(
      { error: "Failed to create category" }, // Fallback: tAdmin("createCategoryError")
      { status: 500 },
    );
  }
}

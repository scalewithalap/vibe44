/**
 * =============================================================================
 * ADMIN BLOG CATEGORY DETAIL API
 * =============================================================================
 *
 * API route for super-admins to manage a single blog category.
 *
 * PATCH  — Update category (name, slug, icon)
 * DELETE — Delete category (posts get category_id = null)
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { db } from "@/lib/db";
import { blogCategories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { captureError } from "@/lib/system/sentry";
import { isBlogEnabled } from "@/lib/config/app";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/** Feature gate — returns 404 when blog is disabled. */
function blogGuard() {
  if (!isBlogEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }
  return null;
}

const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  slug: z.string().min(1).max(100).optional(),
  icon: z.string().max(10).optional(),
});

const idParamSchema = z.object({
  id: z.uuid(),
});

// PATCH /api/super-admin/blog-categories/[id] — Update category
/**
 * Handles PATCH requests for admin blog categories [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const guarded = blogGuard();
  if (guarded) return guarded;

  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const parsedParams = idParamSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest") },
        { status: 400 },
      );
    }

    const body = await request.json();
    const parsed = updateCategorySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest") },
        { status: 400 },
      );
    }

    const updates = parsed.data;

    const [updated] = await db
      .update(blogCategories)
      .set(updates)
      .where(eq(blogCategories.id, parsedParams.data.id))
      .returning({ id: blogCategories.id, name: blogCategories.name, slug: blogCategories.slug });

    if (!updated) {
      return NextResponse.json(
        { error: tAdmin("categoryNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json(updated);
  } catch (error) {
    captureError(error, "blogCategoryPatch");
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 },
    );
  }
}

// DELETE /api/super-admin/blog-categories/[id] — Delete category
/**
 * Handles DELETE requests for admin blog categories [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const guarded = blogGuard();
  if (guarded) return guarded;

  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const parsedParams = idParamSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest") },
        { status: 400 },
      );
    }

    const [deleted] = await db
      .delete(blogCategories)
      .where(eq(blogCategories.id, parsedParams.data.id))
      .returning({ id: blogCategories.id });

    if (!deleted) {
      return NextResponse.json(
        { error: tAdmin("categoryNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    captureError(error, "blogCategoryDelete");
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 },
    );
  }
}

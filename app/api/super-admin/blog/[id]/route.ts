/**
 * =============================================================================
 * ADMIN POST DETAIL API
 * =============================================================================
 *
 * API route for admins to manage a single blog post.
 *
 * GET    - Get a specific post
 * PATCH  - Update a post
 * DELETE - Delete a post
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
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

const updatePostSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  excerpt: z.string().max(500).optional().nullable(),
  coverImage: z.union([z.url(), z.literal("")]).optional().nullable(),
  published: z.boolean().optional(),
  categoryId: z.uuid().optional().nullable(),
});

const idParamSchema = z.object({
  id: z.uuid(),
});

// GET /api/super-admin/blog/[id] - Get single post
/**
 * Handles GET requests for admin posts [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(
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
        { error: tCommon("invalidRequest") },
        { status: 400 },
      );
    }

    const [post] = await db
      .select({
        id: posts.id,
        slug: posts.slug,
        title: posts.title,
        excerpt: posts.excerpt,
        content: posts.content,
        locale: posts.locale,
        coverImage: posts.coverImage,
        authorId: posts.authorId,
        categoryId: posts.categoryId,
        published: posts.published,
        publishedAt: posts.publishedAt,
        metaTitle: posts.metaTitle,
        metaDescription: posts.metaDescription,
        viewCount: posts.viewCount,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
      })
      .from(posts)
      .where(eq(posts.id, parsedParams.data.id));

    if (!post) {
      return NextResponse.json(
        { error: tCommon("postNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json(post);
  } catch (error) {
    log.error("Admin post GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" }, // Fallback: tAdmin("fetchPostError")
      { status: 500 },
    );
  }
}

// PATCH /api/super-admin/blog/[id] - Update post
/**
 * Handles PATCH requests for admin posts [id].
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
    const parsed = updatePostSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest") },
        { status: 400 },
      );
    }

    const updates: Record<string, unknown> = {
      ...parsed.data,
      updatedAt: new Date(),
    };

    const [updatedPost] = await db
      .update(posts)
      .set(updates)
      .where(eq(posts.id, parsedParams.data.id))
      .returning({ id: posts.id, title: posts.title, slug: posts.slug, published: posts.published, updatedAt: posts.updatedAt });

    if (!updatedPost) {
      return NextResponse.json(
        { error: tCommon("postNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json(updatedPost);
  } catch (error) {
    log.error("Admin post PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update post" }, // Fallback: tAdmin("updatePostError")
      { status: 500 },
    );
  }
}

// DELETE /api/super-admin/blog/[id] - Delete post
/**
 * Handles DELETE requests for admin posts [id].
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
        { error: tCommon("invalidRequest") },
        { status: 400 },
      );
    }

    const [deleted] = await db
      .delete(posts)
      .where(eq(posts.id, parsedParams.data.id))
      .returning({ id: posts.id });

    if (!deleted) {
      return NextResponse.json(
        { error: tCommon("postNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("Admin post DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete post" }, // Fallback: tAdmin("deletePostError")
      { status: 500 },
    );
  }
}

/**
 * =============================================================================
 * ADMIN POSTS API
 * =============================================================================
 *
 * API route for admins to list and create blog posts.
 *
 * GET  - List all posts
 * POST - Create a new post
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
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

const createPostSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200),
  content: z.string().min(1),
  excerpt: z.string().max(500).optional().nullable(),
  coverImage: z
    .union([z.url(), z.literal("")])
    .optional()
    .nullable(),
  published: z.boolean().optional().default(false),
  categoryId: z.uuid().optional().nullable(),
});

const postSelect = {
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
};

// GET /api/super-admin/blog - List all posts
/**
 * Handles GET requests for admin posts.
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

    const allPosts = await db
      .select(postSelect)
      .from(posts)
      .orderBy(desc(posts.createdAt));

    return NextResponse.json(allPosts);
  } catch (error) {
    log.error("Admin posts GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" }, // Fallback to localized: tAdmin("fetchPostsError")
      { status: 500 },
    );
  }
}

// POST /api/super-admin/blog - Create new post
/**
 * Handles POST requests for admin posts.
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
    const parsed = createPostSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest") },
        { status: 400 },
      );
    }

    const { title, slug, content, excerpt, coverImage, published, categoryId } =
      parsed.data;

    const [newPost] = await db
      .insert(posts)
      .values({
        title,
        slug,
        content,
        excerpt,
        coverImage,
        published: published ?? false,
        authorId: admin.userId,
        categoryId: categoryId || null,
      })
      .returning({ id: posts.id, title: posts.title, slug: posts.slug, published: posts.published, createdAt: posts.createdAt });

    return NextResponse.json(newPost, { status: 201 });
  } catch (error) {
    log.error("Admin posts POST error:", error);
    return NextResponse.json(
      { error: "Failed to create post" }, // Fallback: tAdmin("createPostError")
      { status: 500 },
    );
  }
}

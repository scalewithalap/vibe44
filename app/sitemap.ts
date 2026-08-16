/**
 * =============================================================================
 * SITEMAP CONFIGURATION
 * =============================================================================
 *
 * Generates a dynamic sitemap for search engines.
 * Includes static pages and published blog posts from the database.
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 * =============================================================================
 */

import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

import { config } from "@/lib/config";
import { isBlogEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

const BASE_URL = config.app.url;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // Static pages (exclude /blog if blog is disabled)
  const staticRoutes = [
    "",
    "/pricing",
    "/contact",
    "/system",
    "/privacy",
    "/terms",
    "/cookies",
    "/docs",
  ];
  if (isBlogEnabled()) staticRoutes.push("/blog");

  const staticPages = staticRoutes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  // Dynamic blog posts from database (only when blog is enabled)
  let blogPages: MetadataRoute.Sitemap = [];
  if (isBlogEnabled()) {
    try {
      const publishedPosts = await db
        .select({
          slug: posts.slug,
          updatedAt: posts.updatedAt,
        })
        .from(posts)
        .where(eq(posts.published, true))
        .orderBy(desc(posts.createdAt));

      blogPages = publishedPosts.map((post) => ({
        url: `${BASE_URL}/blog/${post.slug}`,
        lastModified: post.updatedAt || now,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      }));
    } catch (error) {
      captureError(error, "sitemap");
      const message = error instanceof Error ? error.message : String(error);
      log.warn(`[Sitemap] Could not query dynamic blog posts (${message}). Proceeding with static routes.`);
    }
  }

  return [...staticPages, ...blogPages];
}

/**
 * =============================================================================
 * BLOG ENGINE — SUPABASE-BACKED (i18n-AWARE)
 * =============================================================================
 *
 * Reads published blog posts from the Supabase `posts` table.
 * The Admin Panel's Post Editor writes to this table; this module
 * provides the public read API consumed by the marketing blog pages.
 *
 * i18n STRATEGY:
 * - Each post can exist in multiple locales (slug+locale is unique).
 * - Queries accept a `locale` parameter with automatic EN fallback.
 * - If no localized post exists, the English version is returned.
 *
 * =============================================================================
 */

import { db } from "@/lib/db/drizzle";
import { posts, profiles } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";

// =============================================================================
// TYPES
// =============================================================================

export interface BlogPost {
  /** URL-safe slug */
  slug: string;
  /** Post title */
  title: string;
  /** Short description / excerpt */
  description: string;
  /** ISO 8601 publish date */
  date: string;
  /** Author display name */
  author: string;
  /** Estimated reading time (e.g., "5 min read") */
  readingTime: string;
  /** Categorization tags (derived from meta) */
  tags: string[];
  /** Optional hero image URL */
  image?: string;
  /** Post body content (HTML/Markdown) */
  content: string;
  /** Locale code (e.g., "en", "es", "fr") */
  locale: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const WORDS_PER_MINUTE = 200;
const DEFAULT_LOCALE = "en";

// =============================================================================
// HELPERS
// =============================================================================

function calculateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
  return `${minutes} min read`;
}

/**
 * Maps a Drizzle Post row + author name into the public BlogPost shape.
 */
function mapRowToBlogPost(
  row: {
    slug: string;
    title: string;
    excerpt: string | null;
    content: string;
    coverImage: string | null;
    publishedAt: Date | null;
    metaDescription: string | null;
    locale: string;
  },
  authorName: string | null,
): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    description: row.excerpt || row.metaDescription || "",
    date: row.publishedAt?.toISOString() || new Date().toISOString(),
    author: authorName || "AgentNative Team",
    readingTime: calculateReadingTime(row.content),
    tags: [], // Tags can be added to schema later
    image: row.coverImage || undefined,
    content: row.content,
    locale: row.locale,
  };
}

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Get all published blog posts for a given locale, sorted by publish date descending.
 * Falls back to English posts if no posts exist for the requested locale.
 *
 * @param locale - ISO 639-1 locale code (default: "en")
 */
export async function getAllPosts(
  locale: string = DEFAULT_LOCALE,
): Promise<BlogPost[]> {
  // Try requested locale first
  const rows = await db
    .select({
      slug: posts.slug,
      title: posts.title,
      excerpt: posts.excerpt,
      content: posts.content,
      coverImage: posts.coverImage,
      publishedAt: posts.publishedAt,
      metaDescription: posts.metaDescription,
      locale: posts.locale,
      authorName: profiles.fullName,
    })
    .from(posts)
    .leftJoin(profiles, eq(posts.authorId, profiles.id))
    .where(and(eq(posts.published, true), eq(posts.locale, locale)))
    .orderBy(desc(posts.publishedAt));

  // Fallback to English if no localized posts found
  if (rows.length === 0 && locale !== DEFAULT_LOCALE) {
    return getAllPosts(DEFAULT_LOCALE);
  }

  return rows.map((row) => mapRowToBlogPost(row, row.authorName));
}

/**
 * Get a single published blog post by slug and locale.
 * Returns null if not found or not published.
 * Falls back to English if localized version doesn't exist.
 *
 * @param slug - URL-safe slug
 * @param locale - ISO 639-1 locale code (default: "en")
 */
export async function getPostBySlug(
  slug: string,
  locale: string = DEFAULT_LOCALE,
): Promise<BlogPost | null> {
  const [row] = await db
    .select({
      slug: posts.slug,
      title: posts.title,
      excerpt: posts.excerpt,
      content: posts.content,
      coverImage: posts.coverImage,
      publishedAt: posts.publishedAt,
      metaDescription: posts.metaDescription,
      locale: posts.locale,
      authorName: profiles.fullName,
    })
    .from(posts)
    .leftJoin(profiles, eq(posts.authorId, profiles.id))
    .where(
      and(
        eq(posts.slug, slug),
        eq(posts.published, true),
        eq(posts.locale, locale),
      ),
    );

  // Fallback to English if localized version not found
  if (!row && locale !== DEFAULT_LOCALE) {
    return getPostBySlug(slug, DEFAULT_LOCALE);
  }

  if (!row) return null;

  return mapRowToBlogPost(row, row.authorName);
}

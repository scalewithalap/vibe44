/**
 * =============================================================================
 * DATA CACHING LAYER
 * =============================================================================
 *
 * Centralized caching utilities for database queries and API responses.
 * Uses Next.js `unstable_cache` with tag-based invalidation.
 *
 * Controlled by `shouldEnableCache()` from `lib/config/environment.ts`:
 * - Development mode: cache is bypassed (fresh data every request)
 * - Production/test:  cache is active with configurable TTLs
 *
 * USAGE:
 * ```ts
 * import { cachedQuery, CACHE_TAGS, CACHE_TTL } from "@/lib/cache";
 *
 * const getCachedMetrics = cachedQuery(
 *   async () => db.select().from(metrics),
 *   ["dashboard-metrics"],
 *   { tags: [CACHE_TAGS.dashboard], revalidate: CACHE_TTL.short }
 * );
 *
 * // Call it — returns cached or fresh data based on environment
 * const data = await getCachedMetrics();
 * ```
 *
 * INVALIDATION:
 * ```ts
 * import { revalidateTag } from "next/cache";
 * import { CACHE_TAGS } from "@/lib/cache";
 *
 * // In a mutation action:
 * revalidateTag(CACHE_TAGS.dashboard);
 * ```
 *
 * =============================================================================
 */

import { unstable_cache } from "next/cache";
import { shouldEnableCache } from "@/lib/config/environment";

// =============================================================================
// CACHE TAGS — Type-safe constants for invalidation
// =============================================================================

/**
 * Predefined cache tags for tag-based invalidation.
 *
 * Use these in `cachedQuery()` options and in `revalidateTag()` calls
 * to keep invalidation consistent across the codebase.
 */
export const CACHE_TAGS = {
  /** User profile, preferences, avatar */
  user: "user",
  /** Project list and individual project data */
  projects: "projects",
  /** Organization, members, invitations */
  organizations: "organizations",
  /** Subscription status, billing data, invoices */
  billing: "billing",
  /** Dashboard metrics, charts, revenue */
  dashboard: "dashboard",
  /** Blog posts, categories */
  blog: "blog",
  /** Affiliate stats, payouts, links */
  affiliates: "affiliates",
  /** Waitlist subscribers and counts */
  waitlist: "waitlist",
  /** Contact form submissions */
  contacts: "contacts",
  /** API keys list */
  apiKeys: "api-keys",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

// =============================================================================
// CACHE TTLs — Tiered revalidation periods (seconds)
// =============================================================================

/**
 * Predefined TTLs per data volatility category.
 *
 * | Category | TTL     | Use Case                           |
 * |:---------|:--------|:-----------------------------------|
 * | short    | 60s     | Dashboard metrics, recent activity |
 * | medium   | 5 min   | User profile, project data         |
 * | long     | 1 hour  | Blog posts, pricing tiers          |
 * | day      | 24 hrs  | Waitlist counts, near-static data  |
 */
export const CACHE_TTL = {
  /** 60 seconds — volatile data (dashboard metrics, recent activity) */
  short: 60,
  /** 5 minutes — semi-stable data (user profile, projects) */
  medium: 300,
  /** 1 hour — stable data (blog posts, pricing) */
  long: 3600,
  /** 24 hours — near-static data (waitlist counts) */
  day: 86400,
} as const;

// =============================================================================
// CACHED QUERY — Core utility
// =============================================================================

/**
 * Cache options for `cachedQuery()`.
 */
export interface CacheOptions {
  /** Tags for invalidation via `revalidateTag()` */
  tags?: CacheTag[];
  /** Time-to-live in seconds (default: CACHE_TTL.medium = 300s) */
  revalidate?: number;
}

/**
 * Creates a cached version of an async function.
 *
 * When `shouldEnableCache()` returns `false` (development mode),
 * the raw function is returned — no caching, no stale data.
 *
 * When caching is active, wraps with Next.js `unstable_cache`
 * using the provided keys, tags, and TTL.
 *
 * @param fn - Async function whose result should be cached
 * @param keys - Cache key segments (must uniquely identify this query)
 * @param options - Tags for invalidation and TTL
 * @returns A function that returns cached or fresh data
 *
 * @example
 * ```ts
 * const getCachedUser = cachedQuery(
 *   async () => db.select().from(profiles).where(eq(profiles.id, userId)),
 *   ["user", userId],
 *   { tags: [CACHE_TAGS.user], revalidate: CACHE_TTL.medium }
 * );
 * const user = await getCachedUser();
 * ```
 */
export function cachedQuery<T>(
  fn: () => Promise<T>,
  keys: string[],
  options: CacheOptions = {},
): () => Promise<T> {
  // Development mode — bypass cache entirely for fresh data
  if (!shouldEnableCache()) {
    return fn;
  }

  const { tags = [], revalidate = CACHE_TTL.medium } = options;

  return unstable_cache(fn, keys, {
    tags,
    revalidate,
  }) as () => Promise<T>;
}

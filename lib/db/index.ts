/**
 * =============================================================================
 * DATABASE MODULE INDEX
 * =============================================================================
 *
 * Central export point for database utilities.
 *
 * USAGE:
 * ```ts
 * import { db, schema } from '@/lib/db';
 * import { eq } from 'drizzle-orm';
 *
 * const user = await db
 *   .select()
 *   .from(schema.profiles)
 *   .where(eq(schema.profiles.id, userId));
 * ```
 * =============================================================================
 */

export { db, schema } from "./drizzle";

// Re-export schema types for convenience
export type {
  Profile,
  NewProfile,
  Subscription,
  NewSubscription,
  Post,
  NewPost,
} from "./schema";

// Re-export schema tables
export { profiles, subscriptions, posts } from "./schema";

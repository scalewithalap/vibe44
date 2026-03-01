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

// Re-export commonly used schema types for convenience.
// For the full set of 28+ tables and 40+ types, import from "@/lib/db/schema" directly.
export type {
  Profile,
  NewProfile,
  Subscription,
  NewSubscription,
  Post,
  NewPost,
} from "./schema";

// Re-export commonly used schema tables
export { profiles, subscriptions, posts } from "./schema";

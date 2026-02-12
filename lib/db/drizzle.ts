/**
 * =============================================================================
 * DRIZZLE ORM CLIENT
 * =============================================================================
 *
 * Configures Drizzle ORM to connect to Supabase PostgreSQL.
 * Uses the `postgres` driver for optimal performance.
 *
 * USAGE:
 * ```ts
 * import { db } from '@/lib/db';
 * import { profiles } from '@/lib/db/schema';
 *
 * const users = await db.select().from(profiles).limit(10);
 * ```
 *
 * REQUIRED ENV VARS:
 * - DATABASE_URL: Supabase PostgreSQL connection string
 *   Format: postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
 *
 * @see https://orm.drizzle.team/docs/get-started-postgresql
 * =============================================================================
 */

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Validate environment variable
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL environment variable is required.\n" +
      "Get it from: Supabase Dashboard > Settings > Database > Connection string",
  );
}

/**
 * PostgreSQL connection client.
 * Uses connection pooling for optimal performance.
 */
const connectionString = process.env.DATABASE_URL;

// For serverless environments, use connection pooling
const client = postgres(connectionString, {
  // Prepare statements for better performance
  prepare: false,
  // Connection pool settings
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
});

/**
 * Drizzle ORM database instance.
 * Use this for all database operations.
 *
 * @example
 * ```ts
 * import { db } from '@/lib/db';
 * import { profiles } from '@/lib/db/schema';
 * import { eq } from 'drizzle-orm';
 *
 * // Select
 * const user = await db.select().from(profiles).where(eq(profiles.id, userId));
 *
 * // Insert
 * await db.insert(profiles).values({ id: userId, email: 'user@example.com' });
 *
 * // Update
 * await db.update(profiles).set({ full_name: 'Alap Putatunda' }).where(eq(profiles.id, userId));
 *
 * // Delete
 * await db.delete(profiles).where(eq(profiles.id, userId));
 * ```
 */
export const db = drizzle(client, { schema });

// Export schema for convenience
export { schema };

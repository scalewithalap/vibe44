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

import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// -----------------------------------------------------------------------------
// LAZY SINGLETON — initialized on first use
// -----------------------------------------------------------------------------

let _db: PostgresJsDatabase<typeof schema> | null = null;

/**
 * Get the Drizzle ORM database instance.
 * Initializes lazily on first call to avoid module-level throws
 * that would crash build scripts, type generators, or test runners.
 *
 * @throws Error if DATABASE_URL is not set
 */
function getDb(): PostgresJsDatabase<typeof schema> {
  if (!_db) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL environment variable is required.\n" +
          "Get it from: Supabase Dashboard > Settings > Database > Connection string",
      );
    }

    const client = postgres(connectionString, {
      // Disabled for Supabase PgBouncer (transaction mode, port 6543).
      // If using session mode (port 5432) or direct connections, set to true.
      prepare: false,
      // Serverless note: each function instance creates its own pool.
      // With concurrent invocations, total connections = max × instances.
      // Supabase free tier allows ~60 connections — keep max conservative.
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });

    _db = drizzle(client, { schema });
  }

  return _db;
}

/**
 * Drizzle ORM database instance.
 *
 * A Proxy that lazily initializes the connection on first property access.
 * This prevents module-level crashes if DATABASE_URL is unset during
 * build/type-check, while preserving the `db.select().from(...)` API.
 *
 * @example
 * ```ts
 * import { db } from '@/lib/db';
 * import { profiles } from '@/lib/db/schema';
 * import { eq } from 'drizzle-orm';
 *
 * const user = await db.select().from(profiles).where(eq(profiles.id, userId));
 * ```
 */
export const db = new Proxy({} as PostgresJsDatabase<typeof schema>, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

// Export schema for convenience
export { schema };

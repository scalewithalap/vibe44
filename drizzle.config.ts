/**
 * =============================================================================
 * DRIZZLE KIT CONFIGURATION
 * =============================================================================
 *
 * Configuration for Drizzle Kit CLI.
 * Used for generating and running migrations.
 *
 * COMMANDS:
 * - npm run db:generate - Generate migration files
 * - npm run db:migrate - Apply migrations
 * - npm run db:studio - Open Drizzle Studio
 * =============================================================================
 */

import { defineConfig } from "drizzle-kit";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

export default defineConfig({
  // Path to schema file
  schema: "./lib/db/schema.ts",

  // Output directory for migrations
  out: "./drizzle",

  // Database driver
  dialect: "postgresql",

  // Database connection
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },

  // Verbose output
  verbose: true,

  // Strict mode
  strict: true,
});

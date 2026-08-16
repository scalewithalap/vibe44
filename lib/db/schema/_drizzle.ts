/**
 * Shared Drizzle ORM imports for schema domain files.
 */
export {
  pgTable,
  uuid,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";

export { relations, sql } from "drizzle-orm";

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
} from "drizzle-orm/pg-core";

export { relations } from "drizzle-orm";

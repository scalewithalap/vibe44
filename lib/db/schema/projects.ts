/**
 * Projects table.
 */
import { pgTable, uuid, text, timestamp } from "./_drizzle";
import { profiles } from "./users";

// =============================================================================
// PROJECTS TABLE
// =============================================================================

/**
 * User projects for dashboard management.
 */
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").default("active"), // 'active', 'in_progress', 'completed', 'archived'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

/**
 * Project type definition.
 */
export type Project = typeof projects.$inferSelect;
/**
 * New Project type definition.
 */
export type NewProject = typeof projects.$inferInsert;

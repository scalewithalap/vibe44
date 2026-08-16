/**
 * Notification preferences table.
 */
import { pgTable, uuid, timestamp, boolean } from "./_drizzle";
import { profiles } from "./users";

// =============================================================================
// NOTIFICATION PREFERENCES TABLE
// =============================================================================

/**
 * User notification preferences.
 */
export const notificationPreferences = pgTable("notification_preferences", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => profiles.id, { onDelete: "cascade" }),

  // Email preferences
  marketingEmails: boolean("marketing_emails").default(false),
  securityEmails: boolean("security_emails").default(true),
  productUpdates: boolean("product_updates").default(true),
  weeklyDigest: boolean("weekly_digest").default(false),

  // Timestamps
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

/**
 * Notification Preference type definition.
 */
export type NotificationPreference =
  typeof notificationPreferences.$inferSelect;
/**
 * New Notification Preference type definition.
 */
export type NewNotificationPreference =
  typeof notificationPreferences.$inferInsert;

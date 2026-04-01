/**
 * Security tables: authEvents.
 *
 * Security Logging & Alerting Failures
 * Dedicated table for authentication and security events,
 * separate from activity_logs which tracks business actions.
 */
import { pgTable, uuid, text, timestamp, index } from "./_drizzle";
import { profiles } from "./users";

// =============================================================================
// AUTH EVENTS TABLE
// =============================================================================

/**
 * Security-focused authentication and authorization events.
 * Append-only by design — RLS prevents UPDATE and DELETE.
 *
 * Event types:
 * - login_failed, login_success
 * - mfa_enrolled, mfa_disabled, mfa_challenge_failed
 * - role_changed, api_key_created, password_reset
 * - ip_banned, account_locked, suspicious_activity
 */
export const authEvents = pgTable(
  "auth_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Event classification
    eventType: text("event_type").notNull(),
    severity: text("severity").notNull().default("info"), // 'info' | 'warning' | 'critical'

    // Target identity (nullable — failed logins may not resolve to a user)
    email: text("email"),
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),

    // Request context
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),

    // Structured event data
    metadata: text("metadata"), // JSON string

    // Timestamp
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("auth_events_user_id_idx").on(table.userId),
    index("auth_events_event_type_created_at_idx").on(
      table.eventType,
      table.createdAt,
    ),
    index("auth_events_ip_address_created_at_idx").on(
      table.ipAddress,
      table.createdAt,
    ),
    index("auth_events_email_event_type_idx").on(table.email, table.eventType),
  ],
);

/**
 * Auth Event type definition.
 */
export type AuthEvent = typeof authEvents.$inferSelect;
/**
 * New Auth Event type definition.
 */
export type NewAuthEvent = typeof authEvents.$inferInsert;

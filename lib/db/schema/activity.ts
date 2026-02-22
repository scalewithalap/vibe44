/**
 * Activity & API tables: activityLogs, apiKeys, apiUsageLogs.
 */
import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  index,
} from "./_drizzle";
import { profiles } from "./users";

// =============================================================================
// ACTIVITY LOGS TABLE
// =============================================================================

/**
 * User activity/audit logs.
 */
export const activityLogs = pgTable(
  "activity_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Activity details
    action: text("action").notNull(), // 'login', 'password_change', 'subscription_updated', etc.
    description: text("description"),
    metadata: text("metadata"), // JSON string for extra data
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),

    // Timestamp
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("activity_logs_user_id_created_at_idx").on(
      table.userId,
      table.createdAt,
    ),
    index("activity_logs_action_idx").on(table.action),
  ],
);

/**
 * Activity Log type definition.
 */
export type ActivityLog = typeof activityLogs.$inferSelect;
/**
 * New Activity Log type definition.
 */
export type NewActivityLog = typeof activityLogs.$inferInsert;

// =============================================================================
// API KEYS TABLE
// =============================================================================

/**
 * Developer API keys for programmatic access.
 */
export const apiKeys = pgTable("api_keys", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),

  // Key details
  name: text("name").notNull(), // User-friendly name
  keyPrefix: text("key_prefix").notNull(), // First 8 chars for identification
  keyHash: text("key_hash").notNull(), // Hashed key (never store plain)

  // Permissions & limits
  scopes: text("scopes").default("read"), // 'read', 'write', 'admin'
  rateLimit: integer("rate_limit").default(1000), // Requests per hour

  // Usage tracking
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  usageCount: integer("usage_count").default(0),

  // Status
  isActive: boolean("is_active").default(true),
  expiresAt: timestamp("expires_at", { withTimezone: true }),

  // Timestamps
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

/**
 * Api Key type definition.
 */
export type ApiKey = typeof apiKeys.$inferSelect;
/**
 * New Api Key type definition.
 */
export type NewApiKey = typeof apiKeys.$inferInsert;

// =============================================================================
// API USAGE LOGS TABLE
// =============================================================================

/**
 * API usage logs for analytics dashboard.
 * Tracks all API requests with timing, status, and user context.
 */
export const apiUsageLogs = pgTable(
  "api_usage_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    apiKeyId: uuid("api_key_id").references(() => apiKeys.id, {
      onDelete: "set null",
    }),

    // Request details
    endpoint: text("endpoint").notNull(),
    method: text("method").notNull(), // 'GET', 'POST', etc.
    statusCode: integer("status_code"),
    responseTimeMs: integer("response_time_ms"),

    // Size metrics
    requestSize: integer("request_size"),
    responseSize: integer("response_size"),

    // Context
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    errorMessage: text("error_message"),

    // Timestamp
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("api_usage_logs_user_id_created_at_idx").on(
      table.userId,
      table.createdAt,
    ),
    index("api_usage_logs_endpoint_created_at_idx").on(
      table.endpoint,
      table.createdAt,
    ),
    index("api_usage_logs_api_key_id_idx").on(table.apiKeyId),
  ],
);

/**
 * Api Usage Log type definition.
 */
export type ApiUsageLog = typeof apiUsageLogs.$inferSelect;
/**
 * New Api Usage Log type definition.
 */
export type NewApiUsageLog = typeof apiUsageLogs.$inferInsert;

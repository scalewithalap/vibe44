/**
 * Webhook logs table.
 */
import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  jsonb,
  index,
  uniqueIndex,
  sql,
} from "./_drizzle";

// =============================================================================
// WEBHOOK LOGS TABLE
// =============================================================================

/**
 * Webhook delivery logs for monitoring and retry functionality.
 * Tracks all incoming webhook events from payment providers.
 */
export const webhookLogs = pgTable(
  "webhook_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Provider info
    provider: text("provider").notNull(), // 'stripe', 'polar', 'lemonsqueezy'
    eventType: text("event_type").notNull(),
    eventId: text("event_id"), // Provider's unique event ID

    // Payload (stored for retry capability)
    payload: text("payload"), // JSON string
    headers: text("headers"), // JSON string of relevant headers

    // Status tracking
    status: text("status").notNull().default("pending"), // 'pending', 'processing', 'success', 'failed'
    httpStatus: integer("http_status"),
    errorMessage: text("error_message"),

    // Retry tracking
    attempts: integer("attempts").default(1),
    maxAttempts: integer("max_attempts").default(3),
    lastAttemptAt: timestamp("last_attempt_at", {
      withTimezone: true,
    }).defaultNow(),
    nextRetryAt: timestamp("next_retry_at", { withTimezone: true }),

    // Processing metadata
    processingTimeMs: integer("processing_time_ms"),
    metadata: jsonb("metadata"), // Additional context

    // Timestamps
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("webhook_logs_status_created_at_idx").on(
      table.status,
      table.createdAt,
    ),
    index("webhook_logs_provider_status_idx").on(table.provider, table.status),
    index("webhook_logs_event_id_idx").on(table.eventId),
    // DB-level idempotency: prevents concurrent duplicate webhook processing
    uniqueIndex("webhook_logs_provider_event_id_unique")
      .on(table.provider, table.eventId)
      .where(sql`event_id IS NOT NULL`),
  ],
);

/**
 * Webhook Log type definition.
 */
export type WebhookLog = typeof webhookLogs.$inferSelect;
/**
 * New Webhook Log type definition.
 */
export type NewWebhookLog = typeof webhookLogs.$inferInsert;

/**
 * Webhook Log Status type definition.
 */
export type WebhookLogStatus = "pending" | "processing" | "success" | "failed";

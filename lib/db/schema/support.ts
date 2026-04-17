/**
 * Support tables: aiConversations, aiMessages, supportTickets, ticketReplies, knowledgeBase.
 */
import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "./_drizzle";
import { profiles } from "./users";

// =============================================================================
// AI CONVERSATIONS TABLE
// =============================================================================

/**
 * AI support chat conversations.
 * Tracks all user conversations with the AI support agent.
 * Admin can view these to monitor quality and assist users.
 */
export type SupportAttachment = {
  name: string;
  url: string;
  size: number;
  type: string;
  path?: string;
};

export const aiConversations = pgTable(
  "ai_conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Conversation metadata
    title: text("title"), // Auto-generated from first message or user set
    status: text("status").default("active"), // 'active', 'resolved', 'escalated'

    // Summary for admin quick view
    summary: text("summary"),

    // Message counts
    messageCount: integer("message_count").default(0),

    // Timestamps
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("ai_conversations_user_id_status_idx").on(table.userId, table.status),
    index("ai_conversations_user_id_created_at_idx").on(
      table.userId,
      table.createdAt,
    ),
  ],
);

/**
 * Ai Conversation type definition.
 */
export type AiConversation = typeof aiConversations.$inferSelect;
/**
 * New Ai Conversation type definition.
 */
export type NewAiConversation = typeof aiConversations.$inferInsert;

// =============================================================================
// AI MESSAGES TABLE
// =============================================================================

/**
 * Individual messages within AI conversations.
 */
export const aiMessages = pgTable(
  "ai_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => aiConversations.id, { onDelete: "cascade" }),

    // Message content
    role: text("role").notNull(), // 'user' or 'assistant'
    content: text("content").notNull(),

    // Optional metadata
    metadata: text("metadata"), // JSON string for extra data (tokens used, model, etc.)

    // Timestamp
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("ai_messages_conversation_id_idx").on(table.conversationId),
  ],
);

/**
 * Ai Message type definition.
 */
export type AiMessage = typeof aiMessages.$inferSelect;
/**
 * New Ai Message type definition.
 */
export type NewAiMessage = typeof aiMessages.$inferInsert;

// =============================================================================
// SUPPORT TICKETS TABLE
// =============================================================================

/**
 * Support tickets for human escalation from AI chat.
 * Links to AI conversations for context.
 */
export const supportTickets = pgTable(
  "support_tickets",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Link to original AI conversation (optional)
    aiConversationId: uuid("ai_conversation_id").references(
      () => aiConversations.id,
      { onDelete: "set null" },
    ),

    // Ticket content
    subject: text("subject").notNull(),
    description: text("description").notNull(),
    priority: text("priority").default("normal"), // 'low', 'normal', 'high', 'urgent'
    status: text("status").default("open"), // 'open', 'in_progress', 'waiting', 'resolved', 'closed'
    category: text("category").default("general"), // 'general', 'billing', 'technical', 'feature_request', 'bug'

    // Assignment
    assignedTo: uuid("assigned_to").references(() => profiles.id, {
      onDelete: "set null",
    }),

    // Attachments
    attachments: jsonb("attachments")
      .$type<Array<SupportAttachment>>()
      .default([]),

    // Timestamps
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    archivedAt: timestamp("archived_at", { withTimezone: true }), // Soft-delete
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("support_tickets_user_id_status_idx").on(table.userId, table.status),
    index("support_tickets_status_created_at_idx").on(
      table.status,
      table.createdAt,
    ),
    index("support_tickets_assigned_to_idx").on(table.assignedTo),
  ],
);

/**
 * Support Ticket type definition.
 */
export type SupportTicket = typeof supportTickets.$inferSelect;
/**
 * New Support Ticket type definition.
 */
export type NewSupportTicket = typeof supportTickets.$inferInsert;

/**
 * Ticket Priority type definition.
 */
export type TicketPriority = "low" | "normal" | "high" | "urgent";
/**
 * Ticket Status type definition.
 */
export type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting"
  | "resolved"
  | "closed";
/**
 * Ticket Category type definition.
 */
export type TicketCategory =
  | "general"
  | "billing"
  | "technical"
  | "feature_request"
  | "bug";

// =============================================================================
// TICKET REPLIES TABLE
// =============================================================================

/**
 * Replies/messages within support tickets.
 */
export const ticketReplies = pgTable(
  "ticket_replies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ticketId: text("ticket_id")
      .notNull()
      .references(() => supportTickets.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Reply content
    content: text("content").notNull(),
    isInternal: boolean("is_internal").default(false), // Admin-only notes

    // Attachments
    attachments: jsonb("attachments")
      .$type<Array<SupportAttachment>>()
      .default([]),

    // Timestamp
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [index("ticket_replies_ticket_id_idx").on(table.ticketId)],
);

/**
 * Ticket Reply type definition.
 */
export type TicketReply = typeof ticketReplies.$inferSelect;
/**
 * New Ticket Reply type definition.
 */
export type NewTicketReply = typeof ticketReplies.$inferInsert;

// =============================================================================
// KNOWLEDGE BASE TABLE (RAG)
// =============================================================================

/**
 * Knowledge base for RAG (Retrieval-Augmented Generation).
 * Stores documents with vector embeddings for semantic search.
 * Admin uploads docs, AI uses them to answer questions.
 *
 * @note The embedding column uses pgvector extension (3072 dimensions for Gemini).
 *       We don't define it in Drizzle since pgvector isn't natively supported,
 *       but it exists in the database via migration.
 */
export const knowledgeBase = pgTable(
  "knowledge_base",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Document content
    title: text("title").notNull(),
    content: text("content").notNull(),

    // Categorization
    category: text("category").default("general"),

    // Metadata (for filtering, source tracking, etc.)
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),

    // Status
    isActive: boolean("is_active").default(true),

    // Embedding generation status (for retry tracking)
    embeddingStatus: text("embedding_status").default("pending"),

    // Author tracking
    createdBy: uuid("created_by").references(() => profiles.id, {
      onDelete: "set null",
    }),

    // Timestamps
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("knowledge_base_category_active_idx").on(
      table.category,
      table.isActive,
    ),
    index("knowledge_base_created_by_idx").on(table.createdBy),
  ],
);

/**
 * Knowledge Base Doc type definition.
 */
export type KnowledgeBaseDoc = typeof knowledgeBase.$inferSelect;
/**
 * New Knowledge Base Doc type definition.
 */
export type NewKnowledgeBaseDoc = typeof knowledgeBase.$inferInsert;

/**
 * Knowledge Category type definition.
 */
export type KnowledgeCategory =
  | "general"
  | "faq"
  | "product"
  | "billing"
  | "technical";

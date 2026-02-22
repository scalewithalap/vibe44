/**
 * =============================================================================
 * DATABASE SCHEMA
 * =============================================================================
 *
 * Drizzle ORM schema definitions for all database tables.
 * These map to PostgreSQL tables in Supabase.
 *
 * CONVENTIONS:
 * - Table names: snake_case, plural (e.g., profiles, subscriptions)
 * - Column names: snake_case
 * - Foreign keys: [related_table]_id
 * - Timestamps: created_at, updated_at
 *
 * MIGRATIONS:
 * ```bash
 * npm run db:generate  # Generate migration files
 * npm run db:migrate   # Apply migrations
 * npm run db:studio    # Open Drizzle Studio
 * ```
 *
 * @see https://orm.drizzle.team/docs/sql-schema-declaration
 * =============================================================================
 */

import {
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
import { relations } from "drizzle-orm";

// =============================================================================
// PROFILES TABLE
// =============================================================================

/**
 * User profiles table.
 *
 * Linked to Supabase Auth via the `id` column (references auth.users.id).
 * A trigger in Supabase automatically creates a profile when a user signs up.
 *
 * @see Initial migration creates the trigger
 */
export const profiles = pgTable(
  "profiles",
  {
    // Primary key - matches auth.users.id
    id: uuid("id").primaryKey(),

    // Basic info
    email: text("email").notNull(),
    fullName: text("full_name"),
    avatarUrl: text("avatar_url"),
    tagline: text("tagline"), // Bio / short tagline

    // Subscription info (linked to payment provider)
    subscriptionTier: text("subscription_tier").default("free"),
    subscriptionId: text("subscription_id"),
    customerId: text("customer_id"),
    subscriptionStatus: text("subscription_status"),

    // Role-based access control
    role: text("role").default("user"), // 'user', 'admin' (org), or 'super-admin' (platform)

    // Onboarding
    onboardingCompleted: boolean("onboarding_completed").default(false),
    onboardingStep: integer("onboarding_step").default(0),
    experienceLevel: text("experience_level"), // 'beginner' | 'intermediate' | 'expert'
    goals: jsonb("goals").$type<string[]>(), // Array of selected goals
    productUsage: text("product_usage"), // 'personal' | 'freelance' | 'startup' | 'enterprise'

    // Active organization context (for multi-tenant)
    activeOrgId: uuid("active_org_id"),

    // Usage-based billing tracking
    creditsUsed: integer("credits_used").default(0),
    lastCreditsResetAt: timestamp("last_credits_reset_at", {
      withTimezone: true,
    }),

    // Timestamps
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    // Index on customer_id for payment webhook lookups (db-sync.ts)
    index("profiles_customer_id_idx").on(table.customerId),
  ],
);

/**
 * Profile type inferred from the schema.
 */
export type Profile = typeof profiles.$inferSelect;
/**
 * New Profile type definition.
 */
export type NewProfile = typeof profiles.$inferInsert;

// =============================================================================
// SUBSCRIPTIONS TABLE (OPTIONAL - FOR LOCAL TRACKING)
// =============================================================================

/**
 * Subscriptions table.
 *
 * Stores subscription details synced from the payment provider.
 * This is optional but useful for:
 * - Faster queries (no API calls to payment provider)
 * - Historical data
 * - Offline access to subscription status
 */
export const subscriptions = pgTable(
  "subscriptions",
  {
    // Internal ID
    id: uuid("id").primaryKey().defaultRandom(),

    // User reference
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, {
        onDelete: "cascade",
      }),

    // Provider info
    provider: text("provider").notNull(), // 'stripe', 'polar', 'lemon-squeezy'
    providerSubscriptionId: text("provider_subscription_id").notNull(),
    providerCustomerId: text("provider_customer_id").notNull(),

    // Subscription details
    status: text("status").notNull(), // 'active', 'canceled', 'past_due', etc.
    priceId: text("price_id").notNull(),

    // Billing period
    currentPeriodStart: timestamp("current_period_start", {
      withTimezone: true,
    }),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),

    // Trial
    trialStart: timestamp("trial_start", { withTimezone: true }),
    trialEnd: timestamp("trial_end", { withTimezone: true }),

    // Timestamps
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("subscriptions_user_id_idx").on(table.userId),
    index("subscriptions_status_idx").on(table.status),
    index("subscriptions_provider_subscription_id_idx").on(
      table.providerSubscriptionId,
    ),
  ],
);

/**
 * Subscription type definition.
 */
export type Subscription = typeof subscriptions.$inferSelect;
/**
 * New Subscription type definition.
 */
export type NewSubscription = typeof subscriptions.$inferInsert;

// =============================================================================
// PURCHASES TABLE (ONE-TIME PAYMENTS)
// =============================================================================

/**
 * One-time purchase records.
 *
 * Tracks lifetime deals, single purchases, and other non-subscription payments.
 * Linked to the affiliate system via referralId for commission tracking.
 *
 * @see grantOneTimePaymentAccess in payment providers
 * @see convertReferral in app/actions/affiliate.ts
 */
export const purchases = pgTable(
  "purchases",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // User reference
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Provider info
    provider: text("provider").notNull(), // 'stripe', 'polar', 'lemon-squeezy', 'dodo'
    providerPaymentId: text("provider_payment_id").notNull(), // Checkout session / order ID
    providerCustomerId: text("provider_customer_id").notNull(),

    // Purchase details
    tierGranted: text("tier_granted").notNull(), // 'starter', 'pro'
    amount: integer("amount").notNull(), // In cents
    currency: text("currency").default("usd").notNull(),
    productName: text("product_name"), // Human-readable description
    status: text("status").default("completed").notNull(), // 'completed', 'refunded'

    // Affiliate tracking
    referralId: uuid("referral_id").references(() => referrals.id, {
      onDelete: "set null",
    }),

    // Timestamps
    purchasedAt: timestamp("purchased_at", { withTimezone: true }).defaultNow(),
    refundedAt: timestamp("refunded_at", { withTimezone: true }),
  },
  (table) => [
    index("purchases_user_id_idx").on(table.userId),
    index("purchases_provider_payment_id_idx").on(table.providerPaymentId),
    index("purchases_referral_id_idx").on(table.referralId),
    index("purchases_status_idx").on(table.status),
  ],
);

/**
 * Purchase type definition.
 */
export type Purchase = typeof purchases.$inferSelect;
/**
 * New Purchase type definition.
 */
export type NewPurchase = typeof purchases.$inferInsert;

/**
 * Purchase Status type definition.
 */
export type PurchaseStatus = "completed" | "refunded";

// =============================================================================
// BLOG CATEGORIES TABLE
// =============================================================================

/**
 * Blog categories table.
 *
 * Super-admins manage these via the admin panel.
 * Each post can belong to one category.
 */
export const blogCategories = pgTable("blog_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").default("📄"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

/**
 * Blog Category type definition.
 */
export type BlogCategory = typeof blogCategories.$inferSelect;
/**
 * New Blog Category type definition.
 */
export type NewBlogCategory = typeof blogCategories.$inferInsert;

// =============================================================================
// BLOG POSTS TABLE (FOR DYNAMIC BLOG - OPTIONAL)
// =============================================================================

/**
 * Blog posts table.
 *
 * This is OPTIONAL if you're using MDX files for the blog.
 * Use this if you want a CMS-style blog with database storage.
 */
export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Content
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    excerpt: text("excerpt"),
    content: text("content").notNull(),

    // i18n
    locale: varchar("locale", { length: 5 }).notNull().default("en"),

    // Metadata
    coverImage: text("cover_image"),
    authorId: uuid("author_id").references(() => profiles.id),
    categoryId: uuid("category_id").references(() => blogCategories.id, {
      onDelete: "set null",
    }),

    // Publishing
    published: boolean("published").default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),

    // SEO
    metaTitle: text("meta_title"),
    metaDescription: text("meta_description"),

    // Stats
    viewCount: integer("view_count").default(0),

    // Timestamps
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => ({
    slugLocaleUnique: uniqueIndex("idx_posts_slug_locale").on(
      table.slug,
      table.locale,
    ),
  }),
);

/**
 * Post type definition.
 */
export type Post = typeof posts.$inferSelect;
/**
 * New Post type definition.
 */
export type NewPost = typeof posts.$inferInsert;

// =============================================================================
// RELATIONS
// =============================================================================

/**
 * Define relations between tables for Drizzle's relational queries.
 */
export const profilesRelations = relations(profiles, ({ many }) => ({
  subscriptions: many(subscriptions),
  posts: many(posts),
}));

/**
 * Subscription relations.
 */
export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(profiles, {
    fields: [subscriptions.userId],
    references: [profiles.id],
  }),
}));

/**
 * Post relations.
 */
export const postsRelations = relations(posts, ({ one }) => ({
  author: one(profiles, {
    fields: [posts.authorId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// WAITLIST SUBSCRIBERS TABLE
// =============================================================================

/**
 * Waitlist subscribers for pre-launch email capture.
 */
export const waitlistSubscribers = pgTable("waitlist_subscribers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  source: text("source").default("landing"), // Where signup came from
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

/**
 * Waitlist Subscriber type definition.
 */
export type WaitlistSubscriber = typeof waitlistSubscribers.$inferSelect;
/**
 * New Waitlist Subscriber type definition.
 */
export type NewWaitlistSubscriber = typeof waitlistSubscribers.$inferInsert;

// =============================================================================
// CONTACT SUBMISSIONS TABLE
// =============================================================================

/**
 * Public contact form submissions.
 * Visitors can submit without authentication.
 * Admin reviews and manages submissions from the admin panel.
 */
export const contactSubmissions = pgTable("contact_submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"), // Optional phone number
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").default("new").notNull(), // 'new' | 'read' | 'replied' | 'archived'
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

/**
 * Contact Submission type definition.
 */
export type ContactSubmission = typeof contactSubmissions.$inferSelect;
/**
 * New Contact Submission type definition.
 */
export type NewContactSubmission = typeof contactSubmissions.$inferInsert;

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

// =============================================================================
// ADDITIONAL RELATIONS
// =============================================================================

/**
 * Projects Relations.
 */
export const projectsRelations = relations(projects, ({ one }) => ({
  user: one(profiles, {
    fields: [projects.userId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// INVOICES TABLE
// =============================================================================

/**
 * Invoices for payment records and PDF generation.
 */
export const invoices = pgTable(
  "invoices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Invoice details
    invoiceNumber: text("invoice_number").notNull().unique(),
    amount: integer("amount").notNull(), // Amount in cents
    currency: text("currency").default("usd"),
    status: text("status").default("paid"), // 'draft', 'paid', 'void'

    // Payment provider reference
    providerInvoiceId: text("provider_invoice_id"),
    providerCustomerId: text("provider_customer_id"),

    // Invoice content
    description: text("description"),
    lineItems: text("line_items"), // JSON string of line items

    // Billing details
    billingName: text("billing_name"),
    billingEmail: text("billing_email"),
    billingAddress: text("billing_address"),

    // Dates
    invoiceDate: timestamp("invoice_date", { withTimezone: true }).defaultNow(),
    dueDate: timestamp("due_date", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),

    // Timestamps
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("invoices_user_id_invoice_date_idx").on(
      table.userId,
      table.invoiceDate,
    ),
    index("invoices_status_idx").on(table.status),
  ],
);

/**
 * Invoice type definition.
 */
export type Invoice = typeof invoices.$inferSelect;
/**
 * New Invoice type definition.
 */
export type NewInvoice = typeof invoices.$inferInsert;

/**
 * Invoices Relations.
 */
export const invoicesRelations = relations(invoices, ({ one }) => ({
  user: one(profiles, {
    fields: [invoices.userId],
    references: [profiles.id],
  }),
}));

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
// ADDITIONAL RELATIONS
// =============================================================================

/**
 * Notification Preferences Relations.
 */
export const notificationPreferencesRelations = relations(
  notificationPreferences,
  ({ one }) => ({
    user: one(profiles, {
      fields: [notificationPreferences.userId],
      references: [profiles.id],
    }),
  }),
);

/**
 * Activity Logs Relations.
 */
export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(profiles, {
    fields: [activityLogs.userId],
    references: [profiles.id],
  }),
}));

/**
 * Api Keys Relations.
 */
export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  user: one(profiles, {
    fields: [apiKeys.userId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// AI CONVERSATIONS TABLE
// =============================================================================

/**
 * AI support chat conversations.
 * Tracks all user conversations with the AI support agent.
 * Admin can view these to monitor quality and assist users.
 */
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
// AI CONVERSATION RELATIONS
// =============================================================================

/**
 * Ai Conversations Relations.
 */
export const aiConversationsRelations = relations(
  aiConversations,
  ({ one, many }) => ({
    user: one(profiles, {
      fields: [aiConversations.userId],
      references: [profiles.id],
    }),
    messages: many(aiMessages),
  }),
);

/**
 * Ai Messages Relations.
 */
export const aiMessagesRelations = relations(aiMessages, ({ one }) => ({
  conversation: one(aiConversations, {
    fields: [aiMessages.conversationId],
    references: [aiConversations.id],
  }),
}));

// Add AI conversations to profiles relations
/**
 * Profiles Ai Relations.
 */
export const profilesAiRelations = relations(profiles, ({ many }) => ({
  aiConversations: many(aiConversations),
}));

// =============================================================================
// GENERATED LEGAL DOCUMENTS TABLE
// =============================================================================

/**
 * Stores AI-generated legal documents (Privacy Policy, Terms of Service, etc.)
 * Supports versioning and publishing workflow.
 */
export const generatedLegalDocs = pgTable(
  "generated_legal_docs",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    // Document type
    type: text("type").notNull(), // 'privacy_policy' | 'terms_of_service' | 'cookie_policy' | 'refund_policy'

    // i18n
    locale: varchar("locale", { length: 5 }).notNull().default("en"),

    // Content
    title: text("title").notNull(),
    content: text("content").notNull(), // Markdown content

    // Versioning
    version: integer("version").default(1),
    isPublished: boolean("is_published").default(false),

    // Generation metadata
    metadata: jsonb("metadata"),

    // Timestamps
    generatedAt: timestamp("generated_at", { withTimezone: true }).defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => ({
    typeLocaleUnique: uniqueIndex("idx_legal_type_locale").on(
      table.type,
      table.locale,
    ),
  }),
);

/**
 * Generated Legal Doc type definition.
 */
export type GeneratedLegalDoc = typeof generatedLegalDocs.$inferSelect;
/**
 * New Generated Legal Doc type definition.
 */
export type NewGeneratedLegalDoc = typeof generatedLegalDocs.$inferInsert;

// Legal document types
/**
 * Legal Doc Type type definition.
 */
export type LegalDocType =
  | "privacy_policy"
  | "terms_of_service"
  | "cookie_policy"
  | "refund_policy";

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
    id: uuid("id").primaryKey().defaultRandom(),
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

    // Timestamps
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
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
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => supportTickets.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Reply content
    content: text("content").notNull(),
    isInternal: boolean("is_internal").default(false), // Admin-only notes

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
// SUPPORT TICKET RELATIONS
// =============================================================================

/**
 * Support Tickets Relations.
 */
export const supportTicketsRelations = relations(
  supportTickets,
  ({ one, many }) => ({
    user: one(profiles, {
      fields: [supportTickets.userId],
      references: [profiles.id],
    }),
    assignee: one(profiles, {
      fields: [supportTickets.assignedTo],
      references: [profiles.id],
    }),
    aiConversation: one(aiConversations, {
      fields: [supportTickets.aiConversationId],
      references: [aiConversations.id],
    }),
    replies: many(ticketReplies),
  }),
);

/**
 * Ticket Replies Relations.
 */
export const ticketRepliesRelations = relations(ticketReplies, ({ one }) => ({
  ticket: one(supportTickets, {
    fields: [ticketReplies.ticketId],
    references: [supportTickets.id],
  }),
  user: one(profiles, {
    fields: [ticketReplies.userId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// AFFILIATES TABLE
// =============================================================================

/**
 * Affiliate accounts for referral marketing.
 * Users can apply to become affiliates and earn commissions on referrals.
 */
export const affiliates = pgTable("affiliates", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => profiles.id, { onDelete: "cascade" }),

  // Affiliate details
  code: text("code").notNull().unique(), // Unique referral code (e.g., "john123")
  status: text("status").default("pending"), // 'pending', 'approved', 'rejected', 'suspended'
  commissionRate: integer("commission_rate").default(20), // Percentage (e.g., 20 = 20%)

  // Stats (denormalized for performance)
  totalClicks: integer("total_clicks").default(0),
  totalConversions: integer("total_conversions").default(0),
  totalEarnings: integer("total_earnings").default(0), // In cents
  pendingEarnings: integer("pending_earnings").default(0), // In cents

  // Application details
  applicationNote: text("application_note"),
  rejectionReason: text("rejection_reason"),

  // Timestamps
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

/**
 * Affiliate type definition.
 */
export type Affiliate = typeof affiliates.$inferSelect;
/**
 * New Affiliate type definition.
 */
export type NewAffiliate = typeof affiliates.$inferInsert;

/**
 * Affiliate Status type definition.
 */
export type AffiliateStatus = "pending" | "approved" | "rejected" | "suspended";

// =============================================================================
// REFERRALS TABLE
// =============================================================================

/**
 * Tracks referral clicks and conversions.
 * Created when someone clicks an affiliate link.
 */
export const referrals = pgTable(
  "referrals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    affiliateId: uuid("affiliate_id")
      .notNull()
      .references(() => affiliates.id, { onDelete: "cascade" }),

    // Referred user (null until they sign up)
    referredUserId: uuid("referred_user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),

    // Tracking
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    landingPage: text("landing_page"),

    // Conversion status
    status: text("status").default("clicked"), // 'clicked', 'signed_up', 'converted', 'expired'
    commissionAmount: integer("commission_amount"), // In cents (set when converted)

    // Timestamps
    clickedAt: timestamp("clicked_at", { withTimezone: true }).defaultNow(),
    signedUpAt: timestamp("signed_up_at", { withTimezone: true }),
    convertedAt: timestamp("converted_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }), // Cookie expiry
  },
  (table) => [
    index("referrals_affiliate_id_status_idx").on(
      table.affiliateId,
      table.status,
    ),
    index("referrals_affiliate_id_clicked_at_idx").on(
      table.affiliateId,
      table.clickedAt,
    ),
  ],
);

/**
 * Referral type definition.
 */
export type Referral = typeof referrals.$inferSelect;
/**
 * New Referral type definition.
 */
export type NewReferral = typeof referrals.$inferInsert;

/**
 * Referral Status type definition.
 */
export type ReferralStatus = "clicked" | "signed_up" | "converted" | "expired";

// =============================================================================
// AFFILIATE PAYOUTS TABLE
// =============================================================================

/**
 * Affiliate commission payouts.
 * Tracks payment history and pending payouts.
 */
export const affiliatePayouts = pgTable("affiliate_payouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  affiliateId: uuid("affiliate_id")
    .notNull()
    .references(() => affiliates.id, { onDelete: "cascade" }),

  // Payout details
  amount: integer("amount").notNull(), // In cents
  status: text("status").default("pending"), // 'pending', 'processing', 'completed', 'failed'
  paymentMethod: text("payment_method"), // 'paypal', 'bank_transfer', 'wise', etc.
  paymentDetails: text("payment_details"), // JSON with payment info

  // Processing
  processedBy: uuid("processed_by").references(() => profiles.id, {
    onDelete: "set null",
  }),
  transactionId: text("transaction_id"), // External payment reference

  // Notes
  notes: text("notes"),

  // Timestamps
  requestedAt: timestamp("requested_at", { withTimezone: true }).defaultNow(),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

/**
 * Affiliate Payout type definition.
 */
export type AffiliatePayout = typeof affiliatePayouts.$inferSelect;
/**
 * New Affiliate Payout type definition.
 */
export type NewAffiliatePayout = typeof affiliatePayouts.$inferInsert;

/**
 * Payout Status type definition.
 */
export type PayoutStatus = "pending" | "processing" | "completed" | "failed";

// =============================================================================
// AFFILIATE RELATIONS
// =============================================================================

/**
 * Affiliates Relations.
 */
export const affiliatesRelations = relations(affiliates, ({ one, many }) => ({
  user: one(profiles, {
    fields: [affiliates.userId],
    references: [profiles.id],
  }),
  referrals: many(referrals),
  payouts: many(affiliatePayouts),
}));

/**
 * Referrals Relations.
 */
export const referralsRelations = relations(referrals, ({ one }) => ({
  affiliate: one(affiliates, {
    fields: [referrals.affiliateId],
    references: [affiliates.id],
  }),
  referredUser: one(profiles, {
    fields: [referrals.referredUserId],
    references: [profiles.id],
  }),
}));

/**
 * Affiliate Payouts Relations.
 */
export const affiliatePayoutsRelations = relations(
  affiliatePayouts,
  ({ one }) => ({
    affiliate: one(affiliates, {
      fields: [affiliatePayouts.affiliateId],
      references: [affiliates.id],
    }),
    processor: one(profiles, {
      fields: [affiliatePayouts.processedBy],
      references: [profiles.id],
    }),
  }),
);

// =============================================================================
// ORGANIZATIONS TABLE
// =============================================================================

/**
 * Organizations table.
 * Core entity for multi-tenant team management.
 * The owner_id is the paying customer (Org Admin).
 */
export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),

  // Basic info
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logoUrl: text("logo_url"),

  // Ownership (the paying customer)
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),

  // Subscription (derived from owner's subscription for simplicity)
  subscriptionTier: text("subscription_tier").default("free"),
  maxMembers: integer("max_members").default(1),

  // Seat-based billing
  seatCount: integer("seat_count").default(1), // Purchased seats via billing
  seatPriceId: text("seat_price_id"), // Provider-specific seat price ID

  // Settings (org-level preferences)
  settings: jsonb("settings"),

  // Timestamps
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

/**
 * Organization type definition.
 */
export type Organization = typeof organizations.$inferSelect;
/**
 * New Organization type definition.
 */
export type NewOrganization = typeof organizations.$inferInsert;

// =============================================================================
// ORG MEMBERS TABLE
// =============================================================================

/**
 * Organization members junction table.
 * Links users to organizations with role-based access.
 */
export const orgMembers = pgTable(
  "org_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Organization reference
    orgId: uuid("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),

    // User reference
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Role within the organization
    role: text("role").default("member").notNull(), // 'admin' or 'member'

    // Tracking
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow(),
    invitedBy: uuid("invited_by").references(() => profiles.id, {
      onDelete: "set null",
    }),
  },
  (table) => [
    index("org_members_org_id_user_id_idx").on(table.orgId, table.userId),
    index("org_members_user_id_idx").on(table.userId),
    index("org_members_org_id_role_idx").on(table.orgId, table.role),
  ],
);

/**
 * Org Member type definition.
 */
export type OrgMember = typeof orgMembers.$inferSelect;
/**
 * New Org Member type definition.
 */
export type NewOrgMember = typeof orgMembers.$inferInsert;

/**
 * Org Member Role type definition.
 */
export type OrgMemberRole = "admin" | "member";

// =============================================================================
// ORG INVITATIONS TABLE
// =============================================================================

/**
 * Organization invitations table.
 * Token-based magic link invitations with expiry.
 */
export const orgInvitations = pgTable(
  "org_invitations",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Organization reference
    orgId: uuid("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),

    // Invitee details
    email: text("email").notNull(),
    role: text("role").default("member").notNull(), // Role upon acceptance

    // Token (magic link)
    token: text("token").notNull().unique(),

    // Inviter
    invitedBy: uuid("invited_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Status tracking
    status: text("status").default("pending").notNull(), // 'pending', 'accepted', 'expired', 'revoked'
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),

    // Timestamps
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("org_invitations_org_id_status_idx").on(table.orgId, table.status),
    index("org_invitations_email_idx").on(table.email),
  ],
);

/**
 * Org Invitation type definition.
 */
export type OrgInvitation = typeof orgInvitations.$inferSelect;
/**
 * New Org Invitation type definition.
 */
export type NewOrgInvitation = typeof orgInvitations.$inferInsert;

/**
 * Invitation Status type definition.
 */
export type InvitationStatus = "pending" | "accepted" | "expired" | "revoked";

// =============================================================================
// ORGANIZATION RELATIONS
// =============================================================================

/**
 * Organizations Relations.
 */
export const organizationsRelations = relations(
  organizations,
  ({ one, many }) => ({
    owner: one(profiles, {
      fields: [organizations.ownerId],
      references: [profiles.id],
    }),
    members: many(orgMembers),
    invitations: many(orgInvitations),
  }),
);

/**
 * Org Members Relations.
 */
export const orgMembersRelations = relations(orgMembers, ({ one }) => ({
  organization: one(organizations, {
    fields: [orgMembers.orgId],
    references: [organizations.id],
  }),
  user: one(profiles, {
    fields: [orgMembers.userId],
    references: [profiles.id],
  }),
  inviter: one(profiles, {
    fields: [orgMembers.invitedBy],
    references: [profiles.id],
  }),
}));

/**
 * Org Invitations Relations.
 */
export const orgInvitationsRelations = relations(orgInvitations, ({ one }) => ({
  organization: one(organizations, {
    fields: [orgInvitations.orgId],
    references: [organizations.id],
  }),
  inviter: one(profiles, {
    fields: [orgInvitations.invitedBy],
    references: [profiles.id],
  }),
}));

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

/**
 * Api Usage Logs Relations.
 */
export const apiUsageLogsRelations = relations(apiUsageLogs, ({ one }) => ({
  user: one(profiles, {
    fields: [apiUsageLogs.userId],
    references: [profiles.id],
  }),
  apiKey: one(apiKeys, {
    fields: [apiUsageLogs.apiKeyId],
    references: [apiKeys.id],
  }),
}));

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

// =============================================================================
// KNOWLEDGE BASE TABLE (RAG)
// =============================================================================

/**
 * Knowledge base for RAG (Retrieval-Augmented Generation).
 * Stores documents with vector embeddings for semantic search.
 * Admin uploads docs, AI uses them to answer questions.
 *
 * @note The embedding column uses pgvector extension (768 dimensions for Gemini).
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

/**
 * Knowledge Base Relations.
 */
export const knowledgeBaseRelations = relations(knowledgeBase, ({ one }) => ({
  author: one(profiles, {
    fields: [knowledgeBase.createdBy],
    references: [profiles.id],
  }),
}));

// =============================================================================
// PASSKEYS TABLE (WebAuthn)
// =============================================================================

/**
 * WebAuthn passkey credentials.
 *
 * Stores registered passkeys (platform authenticators, security keys, etc.)
 * for passwordless login via the WebAuthn standard.
 *
 * Uses @simplewebauthn/server for ceremony handling.
 */
export const passkeys = pgTable(
  "passkeys",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // WebAuthn credential data
    credentialId: text("credential_id").notNull().unique(),
    publicKey: text("public_key").notNull(),
    counter: integer("counter").notNull().default(0),

    // Device metadata
    deviceType: text("device_type").notNull(), // 'singleDevice' | 'multiDevice'
    backedUp: boolean("backed_up").notNull().default(false),
    transports: jsonb("transports").$type<string[]>(),

    // User-facing
    friendlyName: text("friendly_name"),

    // Timestamps
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index("passkeys_user_id_idx").on(table.userId),
    index("passkeys_credential_id_idx").on(table.credentialId),
  ],
);

/**
 * Passkey type definition.
 */
export type Passkey = typeof passkeys.$inferSelect;
/**
 * New Passkey type definition.
 */
export type NewPasskey = typeof passkeys.$inferInsert;

// =============================================================================
// WEBAUTHN CHALLENGES TABLE (Ephemeral)
// =============================================================================

/**
 * Ephemeral WebAuthn challenges for registration and authentication.
 *
 * Challenges are short-lived (5 min TTL) and consumed after use.
 * A cleanup job or DB policy should purge expired rows.
 */
export const webauthnChallenges = pgTable("webauthn_challenges", {
  id: uuid("id").primaryKey().defaultRandom(),

  // Challenge data
  challenge: text("challenge").notNull(),
  userId: uuid("user_id"), // Null for authentication, set for registration
  type: text("type").notNull(), // 'registration' | 'authentication'

  // Expiry (5 min TTL)
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),

  // Timestamp
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

/**
 * Webauthn Challenge type definition.
 */
export type WebauthnChallenge = typeof webauthnChallenges.$inferSelect;
/**
 * New Webauthn Challenge type definition.
 */
export type NewWebauthnChallenge = typeof webauthnChallenges.$inferInsert;

// =============================================================================
// PASSKEY RELATIONS
// =============================================================================

/**
 * Passkeys Relations.
 */
export const passkeysRelations = relations(passkeys, ({ one }) => ({
  user: one(profiles, {
    fields: [passkeys.userId],
    references: [profiles.id],
  }),
}));

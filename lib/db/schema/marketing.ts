/**
 * Marketing tables: waitlistSubscribers, contactSubmissions.
 */
import { pgTable, uuid, text, timestamp } from "./_drizzle";

// =============================================================================
// WAITLIST SUBSCRIBERS TABLE
// =============================================================================

/**
 * Waitlist subscribers for pre-launch email capture.
 */
export const waitlistSubscribers = pgTable("waitlist_subscribers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  fullName: text("full_name"),
  source: text("source").default("landing"), // Where signup came from
  status: text("status").default("pending").notNull(), // 'pending' | 'approved' | 'rejected'
  approvedAt: timestamp("approved_at", { withTimezone: true }),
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

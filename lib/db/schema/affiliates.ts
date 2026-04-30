/**
 * Affiliate tables: affiliates, referrals, affiliatePayouts.
 */
import { pgTable, uuid, text, timestamp, integer, index } from "./_drizzle";
import { profiles } from "./users";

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
  payoutMethod: text("payout_method"), // 'wise', 'paypal', 'payoneer'
  payoutEmail: text("payout_email"), // Email address used by the selected payout provider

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

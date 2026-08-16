/**
 * User-centric tables: profiles, subscriptions, purchases.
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
  uniqueIndex,
} from "./_drizzle";
import { getDefaultTierId } from "@/lib/config/pricing";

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

    // Payment provider customer ID (shared across providers)
    customerId: text("customer_id"),

    // Subscription tracking (denormalized from subscriptions table for fast lookups)
    subscriptionTier: text("subscription_tier").default(getDefaultTierId()),
    subscriptionId: text("subscription_id"),
    subscriptionStatus: text("subscription_status"),

    // Onboarding
    onboardingCompleted: boolean("onboarding_completed").default(false),
    onboardingStep: integer("onboarding_step").default(0),

    // Onboarding preferences (collected during onboarding flow)
    experienceLevel: text("experience_level"), // 'beginner' | 'intermediate' | 'expert'
    goals: jsonb("goals").$type<string[]>(), // Array of goal strings
    productUsage: text("product_usage"), // 'personal' | 'freelance' | 'startup' | 'enterprise'

    // Role (for global admin access)
    role: text("role").default("user"), // 'user' | 'super-admin'

    // Active organization (for multi-tenancy context switching)
    activeOrgId: uuid("active_org_id"),

    // Usage-based billing fields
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
    uniqueIndex("subscriptions_provider_subscription_unique").on(
      table.provider,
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

    // User reference (nullable for guest checkout — linked on registration)
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "cascade",
    }),

    // Provider info
    provider: text("provider").notNull(), // 'stripe', 'polar', 'lemon-squeezy', 'dodo'
    providerPaymentId: text("provider_payment_id").notNull(), // Checkout session / order ID
    providerCustomerId: text("provider_customer_id").notNull(),

    // Purchase details
    /** Tier granted by this purchase. NULL for digital product purchases (no tier change). */
    tierGranted: text("tier_granted"), // 'starter', 'pro', or null for digital products
    amount: integer("amount").notNull(), // In cents
    currency: text("currency").default("usd").notNull(),
    productName: text("product_name"), // Human-readable description
    status: text("status").default("completed").notNull(), // 'completed', 'refunded'

    // Digital product delivery
    /** Maps to DIGITAL_PRODUCTS config key (null for tier-based lifetime purchases) */
    productId: text("product_id"),
    /** Unique token for secure download URL generation */
    downloadToken: text("download_token"),
    /** When the download token expires (default 72 hours from purchase) */
    downloadExpiresAt: timestamp("download_expires_at", {
      withTimezone: true,
    }),

    // Affiliate tracking (FK maintained by DB migration; relation in _relations.ts)
    referralId: uuid("referral_id"),

    // Guest checkout: buyer email for linking purchases to registered users
    /** Email of the buyer. Used to link guest purchases to user profiles on registration. */
    buyerEmail: text("buyer_email"),

    // Timestamps
    purchasedAt: timestamp("purchased_at", { withTimezone: true }).defaultNow(),
    refundedAt: timestamp("refunded_at", { withTimezone: true }),
  },
  (table) => [
    index("purchases_user_id_idx").on(table.userId),
    index("purchases_provider_payment_id_idx").on(table.providerPaymentId),
    uniqueIndex("purchases_provider_payment_unique").on(
      table.provider,
      table.providerPaymentId,
    ),
    index("purchases_referral_id_idx").on(table.referralId),
    index("purchases_status_idx").on(table.status),
    index("purchases_buyer_email_idx").on(table.buyerEmail),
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

/**
 * Organization tables: organizations, orgMembers, orgInvitations.
 */
import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  jsonb,
  index,
} from "./_drizzle";
import { profiles } from "./users";
import { getDefaultTierId } from "@/lib/config/pricing";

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
  subscriptionTier: text("subscription_tier").default(getDefaultTierId()),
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

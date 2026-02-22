/**
 * WebAuthn tables: passkeys, webauthnChallenges.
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

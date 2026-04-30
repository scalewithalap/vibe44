/**
 * Generated legal documents & user consent tracking tables.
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
} from "./_drizzle";

import { profiles } from "./users";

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
    typeLocaleVersionUnique: uniqueIndex("idx_legal_type_locale_version").on(
      table.type,
      table.locale,
      table.version,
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
// USER LEGAL CONSENTS TABLE
// =============================================================================

/**
 * Tracks user acceptance of legal documents for compliance (GDPR, etc.).
 * Append-only by design — consent records are immutable.
 */
export const userLegalConsents = pgTable(
  "user_legal_consents",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    // User reference
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    // Document identification
    documentType: text("document_type").notNull(), // 'privacy_policy' | 'terms_of_service' | 'cookie_policy' | 'refund_policy'
    documentVersion: integer("document_version").notNull().default(1),

    // Consent metadata
    consentedAt: timestamp("consented_at", { withTimezone: true }).defaultNow(),
    ipAddress: text("ip_address"),

    // Timestamp
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => ({
    userDocTypeUnique: uniqueIndex("idx_user_legal_consents_user_doc").on(
      table.userId,
      table.documentType,
    ),
    userIdIdx: index("idx_user_legal_consents_user_id").on(table.userId),
  }),
);

/**
 * User Legal Consent type definition.
 */
export type UserLegalConsent = typeof userLegalConsents.$inferSelect;
/**
 * New User Legal Consent type definition.
 */
export type NewUserLegalConsent = typeof userLegalConsents.$inferInsert;

/**
 * Generated legal documents table.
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
  uniqueIndex,
} from "./_drizzle";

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

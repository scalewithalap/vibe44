/**
 * Invoices table.
 */
import { pgTable, uuid, text, timestamp, integer, index, check, sql } from "./_drizzle";
import { profiles } from "./users";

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
    check("invoices_amount_positive", sql`${table.amount} > 0`),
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

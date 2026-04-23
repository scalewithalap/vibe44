/**
 * Invoice Service
 *
 * Core service for creating, retrieving, and managing invoices.
 */

import { db } from "@/lib/db";
import { invoices, profiles } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { randomBytes } from "crypto";
import { config } from "@/lib/config/app";
import type {
  CreateInvoiceParams,
  InvoiceLineItem,
  InvoiceData,
} from "./types";

/**
 * Generate a unique invoice number.
 * Format: INV-YYYYMMDD-XXXX
 */
function generateInvoiceNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const unique = randomBytes(3).toString("hex").toUpperCase();
  return `INV-${year}${month}${day}-${unique}`;
}

/**
 * Create a new invoice record.
 */
export async function createInvoice(params: CreateInvoiceParams) {
  const invoiceNumber = generateInvoiceNumber();

  const lineItems: InvoiceLineItem[] = params.lineItems || [
    {
      description: params.description || "Subscription",
      quantity: 1,
      unitPrice: params.amount,
      total: params.amount,
    },
  ];

  const [invoice] = await db
    .insert(invoices)
    .values({
      userId: params.userId,
      invoiceNumber,
      amount: params.amount,
      currency: params.currency || "usd",
      status: "paid",
      description: params.description,
      lineItems: JSON.stringify(lineItems),
      billingName: params.billingName,
      billingEmail: params.billingEmail,
      billingAddress: params.billingAddress,
      providerInvoiceId: params.providerInvoiceId,
      providerCustomerId: params.providerCustomerId,
      paidAt: new Date(),
    })
    .returning();

  return invoice;
}

/**
 * Get an invoice by ID.
 */
export async function getInvoice(invoiceId: string) {
  const [invoice] = await db
    .select({
      id: invoices.id,
      userId: invoices.userId,
      invoiceNumber: invoices.invoiceNumber,
      amount: invoices.amount,
      currency: invoices.currency,
      status: invoices.status,
      description: invoices.description,
      lineItems: invoices.lineItems,
      billingName: invoices.billingName,
      billingEmail: invoices.billingEmail,
      billingAddress: invoices.billingAddress,
      paidAt: invoices.paidAt,
      createdAt: invoices.createdAt,
    })
    .from(invoices)
    .where(eq(invoices.id, invoiceId));

  return invoice || null;
}

/**
 * Get invoices for a user with pagination.
 * @param userId - The user ID to fetch invoices for
 * @param limit - Number of invoices per page (default 50, max 200)
 * @param offset - Number of invoices to skip (default 0)
 */
export async function getUserInvoices(
  userId: string,
  limit: number = 50,
  offset: number = 0,
) {
  const pageSize = Math.min(Math.max(1, limit), 200);
  const skip = Math.max(0, offset);

  return db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      amount: invoices.amount,
      currency: invoices.currency,
      status: invoices.status,
      description: invoices.description,
      paidAt: invoices.paidAt,
      createdAt: invoices.createdAt,
    })
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.createdAt))
    .limit(pageSize)
    .offset(skip);
}

/**
 * Get invoice with user profile data (for PDF generation).
 */
export async function getInvoiceWithUser(invoiceId: string) {
  const [result] = await db
    .select({
      invoice: invoices,
      user: {
        id: profiles.id,
        fullName: profiles.fullName,
        email: profiles.email,
      },
    })
    .from(invoices)
    .leftJoin(profiles, eq(invoices.userId, profiles.id))
    .where(eq(invoices.id, invoiceId));

  return result || null;
}

// =============================================================================
// PDF DATA BUILDER
// =============================================================================

/**
 * Builds an `InvoiceData` object from a raw invoice record and user profile.
 *
 * Handles JSON parsing of line items with graceful fallback and constructs
 * the full data shape required by `generateInvoicePDF()`.
 *
 * Extracted from `app/api/invoices/[id]/download/route.ts` to keep route
 * handlers thin and domain logic here.
 */
export function buildInvoiceData(
  invoice: {
    id: string;
    invoiceNumber: string;
    amount: number;
    currency: string | null;
    status: string | null;
    description: string | null;
    lineItems: string | null;
    billingName: string | null;
    billingEmail: string | null;
    billingAddress: string | null;
    invoiceDate: Date | null;
    dueDate: Date | null;
    paidAt: Date | null;
  },
  user?: { fullName: string | null; email: string } | null,
): InvoiceData {
  // Parse line items with fallback
  let lineItems: InvoiceLineItem[] = [];
  try {
    lineItems = invoice.lineItems ? JSON.parse(invoice.lineItems) : [];
  } catch {
    lineItems = [
      {
        description: invoice.description || "Subscription",
        quantity: 1,
        unitPrice: invoice.amount,
        total: invoice.amount,
      },
    ];
  }

  return {
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    amount: invoice.amount,
    currency: invoice.currency || "usd",
    status: (invoice.status as "draft" | "paid" | "void") || "paid",
    description: invoice.description || undefined,
    lineItems,
    billingName: invoice.billingName || user?.fullName || undefined,
    billingEmail: invoice.billingEmail || user?.email || undefined,
    billingAddress: invoice.billingAddress || undefined,
    companyName: config.app.name,
    companyEmail: config.email.from || undefined,
    invoiceDate: invoice.invoiceDate || new Date(),
    dueDate: invoice.dueDate || undefined,
    paidAt: invoice.paidAt || undefined,
  };
}

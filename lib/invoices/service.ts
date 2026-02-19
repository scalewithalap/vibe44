/**
 * Invoice Service
 *
 * Core service for creating, retrieving, and managing invoices.
 */

import { db } from "@/lib/db";
import { invoices, profiles } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { randomBytes } from "crypto";
import type { CreateInvoiceParams, InvoiceLineItem } from "./types";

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
 * Get all invoices for a user.
 */
export async function getUserInvoices(userId: string) {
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
    .orderBy(desc(invoices.createdAt));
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

/**
 * Invoice Types
 *
 * Type definitions for the invoice system.
 */

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number; // In cents
  total: number; // In cents
}

/**
 * Invoice Data interface definition.
 */
export interface InvoiceData {
  id: string;
  invoiceNumber: string;
  amount: number; // In cents
  currency: string;
  status: "draft" | "paid" | "void";

  // Content
  description?: string;
  lineItems: InvoiceLineItem[];

  // Billing
  billingName?: string;
  billingEmail?: string;
  billingAddress?: string;

  // Company (from env)
  companyName: string;
  companyAddress?: string;
  companyEmail?: string;

  // Dates
  invoiceDate: Date;
  dueDate?: Date;
  paidAt?: Date;
}

/**
 * Create Invoice Params interface definition.
 */
export interface CreateInvoiceParams {
  userId: string;
  amount: number;
  currency?: string;
  description?: string;
  lineItems?: InvoiceLineItem[];
  billingName?: string;
  billingEmail?: string;
  billingAddress?: string;
  providerInvoiceId?: string;
  providerCustomerId?: string;
}

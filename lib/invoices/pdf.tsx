/**
 * Invoice PDF Generator
 *
 * Generates PDF invoices using @react-pdf/renderer.
 *
 * @server-only - This module MUST NOT be imported in client components.
 * The @react-pdf/renderer library is ~1.5MB and will bloat client bundles.
 */

import "server-only";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { InvoiceData, InvoiceLineItem } from "./types";

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#1a1a1a",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
  },
  companyInfo: {
    fontSize: 10,
  },
  companyName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  invoiceTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#7c3aed",
    textAlign: "right",
  },
  invoiceNumber: {
    fontSize: 10,
    textAlign: "right",
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e5e5",
    marginVertical: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#666",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  billingInfo: {
    fontSize: 10,
    lineHeight: 1.5,
  },
  table: {
    marginTop: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    padding: 10,
    borderRadius: 4,
  },
  tableRow: {
    flexDirection: "row",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  colDescription: {
    flex: 3,
  },
  colQty: {
    flex: 1,
    textAlign: "center",
  },
  colPrice: {
    flex: 1,
    textAlign: "right",
  },
  colTotal: {
    flex: 1,
    textAlign: "right",
  },
  headerText: {
    fontWeight: "bold",
    fontSize: 9,
    color: "#666",
    textTransform: "uppercase",
  },
  totalsSection: {
    marginTop: 20,
    alignItems: "flex-end",
  },
  totalRow: {
    flexDirection: "row",
    width: 200,
    justifyContent: "space-between",
    padding: 8,
  },
  grandTotal: {
    backgroundColor: "#7c3aed",
    color: "#fff",
    borderRadius: 4,
    fontWeight: "bold",
  },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 9,
    color: "#999",
  },
  statusBadge: {
    backgroundColor: "#22c55e",
    color: "#fff",
    padding: "4 12",
    borderRadius: 12,
    fontSize: 9,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
});

// Format currency
function formatCurrency(cents: number, currency = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

// Format date
function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

// Invoice PDF Component
const InvoicePDF: React.FC<{ data: InvoiceData }> = ({ data }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.companyInfo}>
          <Text style={styles.companyName}>{data.companyName}</Text>
          {data.companyAddress && <Text>{data.companyAddress}</Text>}
          {data.companyEmail && <Text>{data.companyEmail}</Text>}
        </View>
        <View>
          <Text style={styles.invoiceTitle}>INVOICE</Text>
          <Text style={styles.invoiceNumber}>{data.invoiceNumber}</Text>
          <Text style={styles.invoiceNumber}>
            {formatDate(data.invoiceDate)}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Billing Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bill To</Text>
        <View style={styles.billingInfo}>
          {data.billingName && <Text>{data.billingName}</Text>}
          {data.billingEmail && <Text>{data.billingEmail}</Text>}
          {data.billingAddress && <Text>{data.billingAddress}</Text>}
        </View>
      </View>

      {/* Status */}
      <View style={{ flexDirection: "row", marginBottom: 20 }}>
        <Text style={styles.sectionTitle}>Status: </Text>
        <Text style={styles.statusBadge}>{data.status.toUpperCase()}</Text>
      </View>

      {/* Line Items Table */}
      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={[styles.colDescription, styles.headerText]}>
            Description
          </Text>
          <Text style={[styles.colQty, styles.headerText]}>Qty</Text>
          <Text style={[styles.colPrice, styles.headerText]}>Price</Text>
          <Text style={[styles.colTotal, styles.headerText]}>Total</Text>
        </View>
        {data.lineItems.map((item: InvoiceLineItem, index: number) => (
          <View key={index} style={styles.tableRow}>
            <Text style={styles.colDescription}>{item.description}</Text>
            <Text style={styles.colQty}>{item.quantity}</Text>
            <Text style={styles.colPrice}>
              {formatCurrency(item.unitPrice, data.currency)}
            </Text>
            <Text style={styles.colTotal}>
              {formatCurrency(item.total, data.currency)}
            </Text>
          </View>
        ))}
      </View>

      {/* Totals */}
      <View style={styles.totalsSection}>
        <View style={styles.totalRow}>
          <Text>Subtotal</Text>
          <Text>{formatCurrency(data.amount, data.currency)}</Text>
        </View>
        <View style={[styles.totalRow, styles.grandTotal]}>
          <Text>Total</Text>
          <Text>{formatCurrency(data.amount, data.currency)}</Text>
        </View>
      </View>

      {/* Footer */}
      <Text style={styles.footer}>
        Thank you for your business! • {data.companyName}
      </Text>
    </Page>
  </Document>
);

/**
 * Generate PDF buffer from invoice data.
 */
export async function generateInvoicePDF(
  data: InvoiceData,
): Promise<Uint8Array> {
  const buffer = await renderToBuffer(<InvoicePDF data={data} />);
  return new Uint8Array(buffer);
}

export { InvoicePDF };

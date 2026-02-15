/**
 * Payment Receipt Email Template
 *
 * Sent after a successful payment.
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.ts by the sender function in lib/email/index.ts.
 *
 * @module lib/email/templates/payment-receipt
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { PaymentReceiptEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Payment receipt email.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function PaymentReceiptEmail({
  name,
  amount,
  date,
  description,
  invoiceNumber,
  receiptUrl,
  previewText,
  content: contentProp,
}: PaymentReceiptEmailProps) {
  const content = contentProp!;

  // Interpolate variables into content strings
  const greeting = interpolate(content.greeting, { name: name ?? "there" });

  return (
    <BaseLayout previewText={previewText ?? content.previewText}>
      <Heading style={emailStyles.h1}>{content.heading}</Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.length > 0 && (
        <Text style={emailStyles.text}>{content.body[0]}</Text>
      )}

      {/* Receipt Details */}
      <Section
        style={{
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          margin: "24px 0",
          padding: "24px",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            <tr>
              <td style={receiptRow}>
                <Text style={receiptLabel}>Amount Paid</Text>
              </td>
              <td style={{ ...receiptRow, textAlign: "right" }}>
                <Text style={receiptValue}>{amount}</Text>
              </td>
            </tr>
            <tr>
              <td style={receiptRow}>
                <Text style={receiptLabel}>Date</Text>
              </td>
              <td style={{ ...receiptRow, textAlign: "right" }}>
                <Text style={receiptValue}>{date}</Text>
              </td>
            </tr>
            <tr>
              <td style={receiptRow}>
                <Text style={receiptLabel}>Description</Text>
              </td>
              <td style={{ ...receiptRow, textAlign: "right" }}>
                <Text style={receiptValue}>{description}</Text>
              </td>
            </tr>
            {invoiceNumber && (
              <tr>
                <td style={receiptRow}>
                  <Text style={receiptLabel}>Invoice #</Text>
                </td>
                <td style={{ ...receiptRow, textAlign: "right" }}>
                  <Text style={receiptValue}>{invoiceNumber}</Text>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Section>

      {receiptUrl && (
        <>
          <Section style={{ textAlign: "center", margin: "24px 0" }}>
            <Button href={receiptUrl} style={emailStyles.button}>
              {content.primaryCta?.text ?? "View Receipt →"}
            </Button>
          </Section>

          <Hr style={emailStyles.hr} />
        </>
      )}

      {content.footer && (
        <Text style={emailStyles.mutedText}>{content.footer}</Text>
      )}

      <Text style={emailStyles.mutedText}>
        If you have any questions about this charge, please reply to this email
        or contact our support team.
      </Text>

      {content.signOff && (
        <Text style={emailStyles.text}>
          Thank you for your business!
          <br />— {content.signOff}
        </Text>
      )}
    </BaseLayout>
  );
}

// Receipt table styles
const receiptRow: React.CSSProperties = {
  padding: "8px 0",
  borderBottom: "1px solid #e0e0e0",
};

const receiptLabel: React.CSSProperties = {
  color: "#666666",
  fontSize: "14px",
  margin: 0,
};

const receiptValue: React.CSSProperties = {
  color: "#1a1a1a",
  fontSize: "14px",
  fontWeight: "600",
  margin: 0,
};

export default PaymentReceiptEmail;

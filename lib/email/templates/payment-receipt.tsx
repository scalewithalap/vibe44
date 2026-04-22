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
  appName,
  content: contentProp,
}: PaymentReceiptEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    amount: amount ?? "",
    date: date ?? "",
    description: description ?? "",
    invoiceNumber: invoiceNumber ?? "",
    appName: appName ?? "",
  };

  // Interpolate variables into content strings
  const greeting = interpolate(content.greeting, vars);

  return (
    <BaseLayout previewText={previewText ?? interpolate(content.previewText, vars)}>
      <Heading style={emailStyles.h1}>
        {interpolate(content.heading, vars)}
      </Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.map((paragraph, index) => (
        <Text key={index} style={emailStyles.text}>
          {interpolate(paragraph, vars)}
        </Text>
      ))}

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
                <Text style={receiptLabel}>
                  {content.amountPaidLabel ?? "Amount Paid"}
                </Text>
              </td>
              <td style={{ ...receiptRow, textAlign: "right" }}>
                <Text style={receiptValue}>{amount}</Text>
              </td>
            </tr>
            <tr>
              <td style={receiptRow}>
                <Text style={receiptLabel}>{content.dateLabel ?? "Date"}</Text>
              </td>
              <td style={{ ...receiptRow, textAlign: "right" }}>
                <Text style={receiptValue}>{date}</Text>
              </td>
            </tr>
            <tr>
              <td style={receiptRow}>
                <Text style={receiptLabel}>
                  {content.descriptionLabel ?? "Description"}
                </Text>
              </td>
              <td style={{ ...receiptRow, textAlign: "right" }}>
                <Text style={receiptValue}>{description}</Text>
              </td>
            </tr>
            {invoiceNumber && (
              <tr>
                <td style={receiptRow}>
                  <Text style={receiptLabel}>
                    {content.invoiceNumberLabel ?? "Invoice #"}
                  </Text>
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

      <Text style={emailStyles.mutedText}>
        {content.supportInstructions
          ? interpolate(content.supportInstructions, vars)
          : "If you have any questions about this charge, please reply to this email or contact our support team."}
      </Text>

      {content.footer && (
        <Text style={emailStyles.mutedText}>
          {interpolate(content.footer, vars)}
        </Text>
      )}

      {content.signOff && (
        <Text style={emailStyles.text}>
          {interpolate(content.signOff, vars)
            .split("\n")
            .map((line: string, i: number) => (
              <React.Fragment key={i}>
                {line}
                {i < content.signOff!.split("\n").length - 1 && <br />}
              </React.Fragment>
            ))}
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

/**
 * Purchase Confirmation Email Template
 *
 * Sent after a successful digital product purchase.
 * Includes a download button with a time-limited secure URL.
 *
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.ts by the sender function in lib/email/index.ts.
 *
 * @module lib/email/templates/purchase-confirmation
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { PurchaseConfirmationEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Purchase confirmation email with download link.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function PurchaseConfirmationEmail({
  name,
  productName,
  amount,
  date,
  invoiceNumber,
  downloadUrl,
  fileName,
  downloadExpiryHours,
  previewText,
  appName,
  content: contentProp,
}: PurchaseConfirmationEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    productName: productName ?? "the product",
    amount: amount ?? "",
    date: date ?? "",
    invoiceNumber: invoiceNumber ?? "",
    fileName: fileName ?? "your file",
    hours: String(downloadExpiryHours),
    appName: appName ?? "",
  };

  const greeting = interpolate(content.greeting, vars);

  return (
    <BaseLayout previewText={previewText ?? interpolate(content.previewText, vars)}>
      <Heading style={emailStyles.h1}>
        {interpolate(content.heading, vars)}
      </Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.length > 0 && (
        <Text style={emailStyles.text}>
          {interpolate(content.body[0], vars)}
        </Text>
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
                <Text style={receiptLabel}>{content.productLabel ?? "Product"}</Text>
              </td>
              <td style={{ ...receiptRow, textAlign: "right" }}>
                <Text style={receiptValue}>{productName}</Text>
              </td>
            </tr>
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

      {/* Download Button */}
      <Section style={{ textAlign: "center", margin: "32px 0" }}>
        <Button
          href={downloadUrl}
          style={{
            ...emailStyles.button,
            backgroundColor: "#10b981",
            fontSize: "16px",
            padding: "14px 32px",
          }}
        >
          {content.primaryCta
            ? interpolate(content.primaryCta.text, vars)
            : `Download ${fileName} →`}
        </Button>
      </Section>

      {/* Expiry Notice */}
      <Text
        style={{
          ...emailStyles.mutedText,
          textAlign: "center",
          fontSize: "13px",
        }}
      >
        {content.body.length > 1
          ? interpolate(content.body[1], vars)
          : `This download link expires in ${downloadExpiryHours} hours. After that, you can request a new link from your purchase confirmation page.`}
      </Text>

      <Hr style={emailStyles.hr} />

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

export default PurchaseConfirmationEmail;

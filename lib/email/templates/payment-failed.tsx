/**
 * Payment Failed Email Template
 *
 * Sent when a subscription payment fails.
 * Provider-agnostic — does not reference any specific payment provider.
 *
 * @module lib/email/templates/payment-failed
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { PaymentFailedEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/** Red-tinted warning box for payment failure urgency. */
const paymentWarningBox: React.CSSProperties = {
  ...emailStyles.warningBox,
  backgroundColor: "#fef3f3",
  borderLeftColor: "#e74c3c",
};

/**
 * Payment failed notification email.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function PaymentFailedEmail({
  name,
  planName,
  amount,
  nextRetryDate,
  updatePaymentUrl,
  previewText,
  appName,
  content: contentProp,
}: PaymentFailedEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    planName: planName ?? "your plan",
    amount: amount,
    nextRetryDate: nextRetryDate ?? "soon",
    appName: appName ?? "",
  };

  const greeting = interpolate(content.greeting, vars);

  return (
    <BaseLayout
      previewText={previewText ?? interpolate(content.previewText, vars)}
    >
      <Heading style={emailStyles.h1}>
        {interpolate(content.heading, vars)}
      </Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.map((paragraph, index) => (
        <Text key={index} style={emailStyles.text}>
          {interpolate(paragraph, vars)}
        </Text>
      ))}

      {/* Payment Details */}
      <Section style={paymentWarningBox}>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>{content.planLabel ?? "Plan:"}</strong> {planName}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>{content.amountLabel ?? "Amount:"}</strong> {amount}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0" }}>
          <strong>{content.nextRetryLabel ?? "Next retry:"}</strong> {nextRetryDate}
        </Text>
      </Section>

      <Hr style={emailStyles.hr} />

      {content.primaryCta && (
        <Button href={updatePaymentUrl} style={emailStyles.button}>
          {content.primaryCta.text}
        </Button>
      )}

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

export default PaymentFailedEmail;

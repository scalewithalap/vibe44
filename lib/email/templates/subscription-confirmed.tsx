/**
 * Subscription Confirmed Email Template
 *
 * Sent when a user's subscription is activated.
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.ts by the sender function in lib/email/index.ts.
 *
 * @module lib/email/templates/subscription-confirmed
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { SubscriptionConfirmedEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Subscription confirmation email.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function SubscriptionConfirmedEmail({
  name,
  planName,
  amount,
  interval,
  nextBillingDate,
  manageUrl,
  previewText,
  content: contentProp,
}: SubscriptionConfirmedEmailProps) {
  const content = contentProp!;

  // Interpolate variables into content strings
  const greeting = interpolate(content.greeting, { name: name ?? "there" });

  return (
    <BaseLayout previewText={previewText ?? content.previewText}>
      <Heading style={emailStyles.h1}>{content.heading}</Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      <Text style={emailStyles.text}>
        Great news! Your <strong>{planName}</strong> subscription is now active.
        Thank you for your support!
      </Text>

      {/* Subscription Details Box */}
      <Section style={emailStyles.infoBox}>
        <Text
          style={{ ...emailStyles.text, margin: "0 0 8px", fontWeight: "600" }}
        >
          Subscription Details
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0" }}>
          <strong>Plan:</strong> {planName}
          <br />
          <strong>Amount:</strong> {amount}/{interval}
          <br />
          <strong>Next billing:</strong> {nextBillingDate}
        </Text>
      </Section>

      {content.steps && content.steps.length > 0 && (
        <>
          <Text style={emailStyles.text}>
            You now have access to all {planName} features. Here's what's
            included:
          </Text>

          <Text style={{ ...emailStyles.text, marginLeft: "16px" }}>
            {content.steps.map((step, index) => (
              <React.Fragment key={step.number}>
                ✓ {step.text}
                {index < content.steps!.length - 1 && <br />}
              </React.Fragment>
            ))}
          </Text>
        </>
      )}

      <Hr style={emailStyles.hr} />

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <Button href={manageUrl} style={emailStyles.button}>
          {content.primaryCta?.text ?? "Manage Subscription →"}
        </Button>
      </Section>

      <Hr style={emailStyles.hr} />

      {content.footer && (
        <Text style={emailStyles.mutedText}>{content.footer}</Text>
      )}

      {content.signOff && (
        <Text style={emailStyles.text}>
          {content.signOff.split("\n").map((line, i) => (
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

export default SubscriptionConfirmedEmail;

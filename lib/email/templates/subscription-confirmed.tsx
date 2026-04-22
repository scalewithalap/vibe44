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
  appName,
  content: contentProp,
}: SubscriptionConfirmedEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    planName: planName ?? "your plan",
    amount: amount,
    interval: interval,
    nextBillingDate: nextBillingDate,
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

      {/* Subscription Details Box */}
      <Section style={emailStyles.infoBox}>
        <Text
          style={{ ...emailStyles.text, margin: "0 0 8px", fontWeight: "600" }}
        >
          {content.detailsHeading ?? "Subscription Details"}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0" }}>
          <strong>{content.planLabel ?? "Plan:"}</strong> {planName}
          <br />
          <strong>{content.amountLabel ?? "Amount:"}</strong> {amount}/{interval}
          <br />
          <strong>{content.nextRetryLabel ?? "Next billing:"}</strong>{" "}
          {nextBillingDate}
        </Text>
      </Section>

      {content.steps && content.steps.length > 0 && (
        <>
          <Text style={emailStyles.text}>
            {content.featuresIntroduction
              ? interpolate(content.featuresIntroduction, vars)
              : `You now have access to all ${planName} features. Here's what's included:`}
          </Text>

          <Text style={{ ...emailStyles.text, marginLeft: "16px" }}>
            {content.steps.map((step, index) => (
              <React.Fragment key={step.number}>
                ✓ {interpolate(step.text, vars)}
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

export default SubscriptionConfirmedEmail;

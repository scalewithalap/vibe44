/**
 * Trial Expiring Email Template
 *
 * Sent when a user's trial is about to expire.
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.ts by the sender function in lib/email/index.ts.
 *
 * @module lib/email/templates/trial-expiring
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { TrialExpiringEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Trial expiration reminder email.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function TrialExpiringEmail({
  name,
  daysRemaining,
  planName,
  upgradeUrl,
  expirationDate,
  features = [],
  previewText,
  appName,
  content: contentProp,
}: TrialExpiringEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    planName: planName ?? "your plan",
    daysLeft: daysRemaining,
    expirationDate: expirationDate ?? "",
    appName: appName ?? "",
  };

  // Interpolate variables into content strings
  const greeting = interpolate(content.greeting, vars);

  // Urgency styling based on days remaining
  const isUrgent = daysRemaining <= 2;

  // Dynamic heading based on days remaining
  const headingText =
    daysRemaining === 1
      ? content.headingTomorrow
        ? interpolate(content.headingTomorrow, vars)
        : "⚠️ Your Trial Ends Tomorrow"
      : content.headingDays
      ? interpolate(content.headingDays, vars)
      : `${isUrgent ? "⚠️ " : ""}Your Trial Ends in ${daysRemaining} Days`;

  return (
    <BaseLayout previewText={previewText ?? interpolate(content.previewText, vars)}>
      <Heading style={emailStyles.h1}>{headingText}</Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.map((paragraph, index) => (
        <Text key={index} style={emailStyles.text}>
          {interpolate(paragraph, vars)}
        </Text>
      ))}

      {/* Warning/Info Box */}
      <Section style={isUrgent ? emailStyles.warningBox : emailStyles.infoBox}>
        <Text
          style={{
            ...emailStyles.mutedText,
            margin: 0,
            color: isUrgent ? "#8a6d3b" : "#31708f",
          }}
        >
          {isUrgent ? "⏰ " : "📅 "}
          <strong>
            {content.daysRemainingLabel
              ? interpolate(content.daysRemainingLabel, vars)
              : `${daysRemaining} day${daysRemaining !== 1 ? "s" : ""} remaining on your ${planName} trial`}
          </strong>
        </Text>
      </Section>

      {/* Use steps from content adapter OR features prop */}
      {content.steps && content.steps.length > 0 && (
        <>
          <Text style={emailStyles.text}>
            {content.featuresIntroduction
              ? interpolate(content.featuresIntroduction, vars)
              : `Here's what you'll keep with ${planName}:`}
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

      {/* Fallback to features prop if no steps in content */}
      {(!content.steps || content.steps.length === 0) &&
        features.length > 0 && (
          <>
            <Text style={emailStyles.text}>
              {content.featuresIntroduction
                ? interpolate(content.featuresIntroduction, vars)
                : `Here's what you'll keep with ${planName}:`}
            </Text>

            <Text style={{ ...emailStyles.text, marginLeft: "16px" }}>
              {features.map((feature, index) => (
                <React.Fragment key={index}>
                  ✓ {interpolate(feature, vars)}
                  {index < features.length - 1 && <br />}
                </React.Fragment>
              ))}
            </Text>
          </>
        )}

      <Hr style={emailStyles.hr} />

      <Section style={{ textAlign: "center", margin: "32px 0" }}>
        <Button
          href={upgradeUrl}
          style={{
            ...emailStyles.button,
            backgroundColor: isUrgent ? "#e74c3c" : "#000000",
          }}
        >
          {content.primaryCta?.text ?? "Upgrade Now →"}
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

export default TrialExpiringEmail;

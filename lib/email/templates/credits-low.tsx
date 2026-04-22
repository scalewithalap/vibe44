/**
 * Credits Low Warning Email Template
 *
 * Sent when AI credits drop below a configurable threshold.
 * Provider-agnostic — does not reference any specific payment provider.
 *
 * @module lib/email/templates/credits-low
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { CreditsLowEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Credits low warning email.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function CreditsLowEmail({
  name,
  creditsRemaining,
  creditsLimit,
  planName,
  upgradeUrl,
  previewText,
  appName,
  content: contentProp,
}: CreditsLowEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    creditsRemaining: creditsRemaining ?? 0,
    creditsLimit: creditsLimit ?? 0,
    planName: planName ?? "your plan",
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

      {/* Credits Summary */}
      <Section style={emailStyles.warningBox}>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>{content.creditsRemainingLabel ?? "Credits remaining:"}</strong>{" "}
          {creditsRemaining} / {creditsLimit}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0" }}>
          <strong>{content.currentPlanLabel ?? "Current plan:"}</strong> {planName}
        </Text>
      </Section>

      <Hr style={emailStyles.hr} />

      {content.primaryCta && (
        <Button href={upgradeUrl} style={emailStyles.button}>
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

export default CreditsLowEmail;

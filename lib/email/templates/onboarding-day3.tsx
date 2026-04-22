/**
 * Onboarding Day-3 Follow-Up Email Template
 *
 * Sent 3 days after signup if the user has not deployed.
 * Encourages them to complete the quick-start guide and join the community.
 *
 * @module lib/email/templates/onboarding-day3
 */

import { Button, Heading, Hr, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { OnboardingDay3EmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Onboarding day-3 follow-up email for new users.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function OnboardingDay3Email({
  name,
  quickStartUrl,
  communityUrl,
  previewText,
  appName,
  content: contentProp,
}: OnboardingDay3EmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    appName: appName ?? "",
  };

  const greeting = interpolate(content.greeting, vars);

  return (
    <BaseLayout previewText={previewText ?? content.previewText}>
      <Heading style={emailStyles.h1}>
        {interpolate(content.heading, vars)}
      </Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.map((paragraph, index) => (
        <Text key={index} style={emailStyles.text}>
          {interpolate(paragraph, vars)}
        </Text>
      ))}

      {content.steps && content.steps.length > 0 && (
        <Text style={{ ...emailStyles.text, marginLeft: "16px" }}>
          {content.steps.map((step) => (
            <React.Fragment key={step.number}>
              <strong>{step.number}.</strong> {step.text}
              <br />
            </React.Fragment>
          ))}
        </Text>
      )}

      <Hr style={emailStyles.hr} />

      {content.primaryCta && (
        <Button href={quickStartUrl} style={emailStyles.button}>
          {content.primaryCta.text}
        </Button>
      )}

      {content.secondaryCta && (
        <>
          <Text style={emailStyles.mutedText}>{"\u00A0"}</Text>
          <Button href={communityUrl} style={emailStyles.buttonSecondary}>
            {content.secondaryCta.text}
          </Button>
        </>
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

export default OnboardingDay3Email;

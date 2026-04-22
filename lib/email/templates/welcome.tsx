/**
 * Welcome Email Template
 *
 * Sent to new users after signing up.
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.ts by the sender function in lib/email/index.ts.
 *
 * @module lib/email/templates/welcome
 */

import { Button, Heading, Hr, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { WelcomeEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Welcome email for new users.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 *
 * @example
 * ```tsx
 * <WelcomeEmail
 *   name="John"
 *   dashboardUrl="https://app.example.com/dashboard"
 *   content={welcomeContent}
 * />
 * ```
 */
export function WelcomeEmail({
  name,
  dashboardUrl,
  previewText,
  appName,
  content: contentProp,
}: WelcomeEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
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

      {content.steps && content.steps.length > 0 && (
        <Text style={{ ...emailStyles.text, marginLeft: "16px" }}>
          {content.steps.map((step) => (
            <React.Fragment key={step.number}>
              <strong>{step.number}.</strong> {interpolate(step.text, vars)}
              <br />
            </React.Fragment>
          ))}
        </Text>
      )}

      <Hr style={emailStyles.hr} />

      {content.primaryCta && (
        <Button href={dashboardUrl} style={emailStyles.button}>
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

export default WelcomeEmail;

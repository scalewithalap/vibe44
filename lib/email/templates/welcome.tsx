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
  content: contentProp,
}: WelcomeEmailProps) {
  const content = contentProp!;

  // Interpolate variables into content strings
  const greeting = interpolate(content.greeting, { name: name ?? "there" });

  return (
    <BaseLayout previewText={previewText ?? content.previewText}>
      <Heading style={emailStyles.h1}>{content.heading}</Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.map((paragraph, index) => (
        <Text key={index} style={emailStyles.text}>
          {paragraph}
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
        <Button href={dashboardUrl} style={emailStyles.button}>
          {content.primaryCta.text}
        </Button>
      )}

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

export default WelcomeEmail;

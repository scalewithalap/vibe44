/**
 * Waitlist Approved Email Template
 *
 * Sent to users after their waitlist entry is approved by an admin.
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.ts by the sender function in lib/email/index.ts.
 *
 * @module lib/email/templates/waitlist-approved
 */

import { Button, Heading, Hr, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { WaitlistApprovedEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Waitlist approved email for new users.
 *
 * @example
 * ```tsx
 * <WaitlistApprovedEmail
 *   name="John"
 *   loginUrl="https://app.example.com/login"
 *   content={waitlistApprovedContent}
 * />
 * ```
 */
export function WaitlistApprovedEmail({
  name,
  loginUrl,
  previewText,
  content: contentProp,
}: WaitlistApprovedEmailProps) {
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

      <Hr style={emailStyles.hr} />

      {content.primaryCta && (
        <Button href={loginUrl} style={emailStyles.button}>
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

export default WaitlistApprovedEmail;

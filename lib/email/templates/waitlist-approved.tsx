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
  appName,
  content: contentProp,
}: WaitlistApprovedEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    loginUrl: loginUrl ?? "",
    appName: appName ?? "",
  };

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

      <Hr style={emailStyles.hr} />

      {content.primaryCta && (
        <Button href={loginUrl} style={emailStyles.button}>
          {interpolate(content.primaryCta.text, vars)}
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

export default WaitlistApprovedEmail;

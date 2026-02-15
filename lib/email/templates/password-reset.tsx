/**
 * Password Reset Email Template
 *
 * Sent when a user requests to reset their password.
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.ts by the sender function in lib/email/index.ts.
 *
 * @module lib/email/templates/password-reset
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { PasswordResetEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Password reset email with reset link.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function PasswordResetEmail({
  name,
  resetUrl,
  expiresInMinutes = 60,
  previewText,
  content: contentProp,
}: PasswordResetEmailProps) {
  const content = contentProp!;

  // Interpolate variables into content strings
  const greeting = interpolate(content.greeting, { name: name ?? "there" });
  const bodyText = content.body.map((p) =>
    interpolate(p, { expiresIn: expiresInMinutes }),
  );

  return (
    <BaseLayout previewText={previewText ?? content.previewText}>
      <Heading style={emailStyles.h1}>{content.heading}</Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {bodyText.map((paragraph, index) => (
        <Text key={index} style={emailStyles.text}>
          {paragraph}
        </Text>
      ))}

      <Section style={{ textAlign: "center", margin: "32px 0" }}>
        <Button href={resetUrl} style={emailStyles.button}>
          {content.primaryCta?.text ?? "Reset Password →"}
        </Button>
      </Section>

      <Section style={emailStyles.warningBox}>
        <Text style={{ ...emailStyles.mutedText, margin: 0, color: "#8a6d3b" }}>
          ⏱️ This link expires in <strong>{expiresInMinutes} minutes</strong>.
          <br />
          If you didn't request this, you can safely ignore this email.
        </Text>
      </Section>

      <Hr style={emailStyles.hr} />

      <Text style={emailStyles.mutedText}>
        If the button doesn't work, copy and paste this link into your browser:
      </Text>

      <Text
        style={{
          ...emailStyles.mutedText,
          wordBreak: "break-all",
          fontSize: "12px",
        }}
      >
        {resetUrl}
      </Text>

      <Hr style={emailStyles.hr} />

      {content.footer && (
        <Text style={emailStyles.mutedText}>{content.footer}</Text>
      )}

      {content.signOff && (
        <Text style={emailStyles.text}>— {content.signOff}</Text>
      )}
    </BaseLayout>
  );
}

export default PasswordResetEmail;

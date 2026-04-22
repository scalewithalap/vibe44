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
  appName,
  content: contentProp,
}: PasswordResetEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    expiresIn: String(expiresInMinutes),
    appName: appName ?? "",
    resetUrl: resetUrl ?? "",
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

      <Section style={{ textAlign: "center", margin: "32px 0" }}>
        <Button href={resetUrl} style={emailStyles.button}>
          {content.primaryCta
            ? interpolate(content.primaryCta.text, vars)
            : "Reset Password →"}
        </Button>
      </Section>

      {content.warning && (
        <Section style={emailStyles.warningBox}>
          <Text
            style={{ ...emailStyles.mutedText, margin: 0, color: "#8a6d3b" }}
          >
            {interpolate(content.warning, vars)}
          </Text>
        </Section>
      )}

      <Hr style={emailStyles.hr} />

      <Text style={emailStyles.mutedText}>
        {interpolate(
          content.linkHelp ??
            "If the button doesn't work, copy and paste this link into your browser:",
          vars
        )}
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
        <Text style={emailStyles.mutedText}>
          {interpolate(content.footer, vars)}
        </Text>
      )}

      {content.signOff && (
        <Text style={emailStyles.text}>
          — {interpolate(content.signOff, vars)}
        </Text>
      )}
    </BaseLayout>
  );
}

export default PasswordResetEmail;

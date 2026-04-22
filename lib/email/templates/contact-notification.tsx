/**
 * Contact Form Notification Email Template
 *
 * Sent to the site admin when a new contact form submission is received.
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.ts by the sender function in lib/email/index.ts.
 * Falls back to inline English defaults if `content` fields are absent.
 *
 * @module lib/email/templates/contact-notification
 */

import { Heading, Hr, Text, Section } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { ContactNotificationEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Admin notification email for new contact form submissions.
 * Receives locale-resolved `content` via props; uses inline English defaults
 * for fields not present in the catalog.
 */
export function ContactNotificationEmail({
  senderName,
  senderEmail,
  phone,
  subject,
  message,
  submittedAt,
  previewText,
  appName,
  content: contentProp,
}: ContactNotificationEmailProps) {
  const content = contentProp!;

  const vars = {
    senderName: senderName ?? "Someone",
    senderEmail: senderEmail ?? "",
    phone: phone ?? "",
    subject: subject ?? "No Subject",
    submittedAt: submittedAt ?? "",
    appName: appName ?? "",
  };

  return (
    <BaseLayout
      previewText={
        previewText ??
        interpolate(content?.previewText ?? "New contact: {{subject}}", vars)
      }
    >
      <Heading style={emailStyles.h1}>
        {interpolate(content?.heading ?? "New Contact Form Submission", vars)}
      </Heading>

      <Text style={emailStyles.text}>
        {interpolate(
          content?.body?.[0] ??
            "A new contact form submission has been received.",
          vars
        )}
      </Text>

      <Hr style={emailStyles.hr} />

      <Section>
        <Text style={emailStyles.text}>
          <strong>{content?.fromLabel ?? "From"}:</strong> {senderName} (
          {senderEmail})
        </Text>
        {phone && (
          <Text style={emailStyles.text}>
            <strong>{content?.phoneLabel ?? "Phone"}:</strong> {phone}
          </Text>
        )}
        <Text style={emailStyles.text}>
          <strong>{content?.subjectLabel ?? "Subject"}:</strong> {subject}
        </Text>
        <Text style={emailStyles.text}>
          <strong>{content?.dateLabel ?? "Date"}:</strong> {submittedAt}
        </Text>
      </Section>

      <Hr style={emailStyles.hr} />

      <Text style={emailStyles.text}>
        <strong>{content?.messageLabel ?? "Message"}:</strong>
      </Text>
      <Text
        style={{
          ...emailStyles.text,
          backgroundColor: "#f4f4f5",
          padding: "16px",
          borderRadius: "8px",
          whiteSpace: "pre-wrap" as const,
        }}
      >
        {message}
      </Text>

      <Hr style={emailStyles.hr} />

      <Text style={emailStyles.mutedText}>
        {interpolate(
          content?.replyInstructions ?? "Reply directly to {{senderEmail}} to respond.",
          vars
        )}
      </Text>

      {content?.footer && (
        <Text style={emailStyles.mutedText}>
          {interpolate(content.footer, vars)}
        </Text>
      )}

      {content?.signOff && (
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

export default ContactNotificationEmail;

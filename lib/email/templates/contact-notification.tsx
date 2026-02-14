/**
 * Contact Form Notification Email Template
 *
 * Sent to the site admin when a new contact form submission is received.
 * Content is locale-resolved — the `content` prop is loaded from
 * /locales/emails/{locale}.json by the sender function in lib/email/index.ts.
 * Falls back to inline English defaults if `content` fields are absent.
 *
 * @module lib/email/templates/contact-notification
 */

import { Heading, Hr, Text, Section } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { ContactNotificationEmailProps } from "../types";

/**
 * Admin notification email for new contact form submissions.
 * Receives locale-resolved `content` via props; uses inline English defaults
 * for fields not present in the catalog.
 */
export function ContactNotificationEmail({
  senderName,
  senderEmail,
  phone,
  department,
  subject,
  message,
  submittedAt,
  previewText,
  content,
}: ContactNotificationEmailProps) {
  return (
    <BaseLayout
      previewText={
        previewText ?? content?.previewText ?? `New contact: ${subject}`
      }
    >
      <Heading style={emailStyles.h1}>
        {content?.heading ?? "New Contact Form Submission"}
      </Heading>

      <Text style={emailStyles.text}>
        {content?.body?.[0] ??
          "A new contact form submission has been received."}
      </Text>

      <Hr style={emailStyles.hr} />

      <Section>
        <Text style={emailStyles.text}>
          <strong>From:</strong> {senderName} ({senderEmail})
        </Text>
        {phone && (
          <Text style={emailStyles.text}>
            <strong>Phone:</strong> {phone}
          </Text>
        )}
        {department && (
          <Text style={emailStyles.text}>
            <strong>Department:</strong>{" "}
            {department.charAt(0).toUpperCase() + department.slice(1)}
          </Text>
        )}
        <Text style={emailStyles.text}>
          <strong>Subject:</strong> {subject}
        </Text>
        <Text style={emailStyles.text}>
          <strong>Date:</strong> {submittedAt}
        </Text>
      </Section>

      <Hr style={emailStyles.hr} />

      <Text style={emailStyles.text}>
        <strong>Message:</strong>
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
        {content?.footer ?? `Reply directly to ${senderEmail} to respond.`}
      </Text>
    </BaseLayout>
  );
}

export default ContactNotificationEmail;

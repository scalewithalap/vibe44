/**
 * Organization Member Joined Email Template
 *
 * Sent to the org owner when a new member accepts an invite.
 *
 * @module lib/email/templates/org-member-joined
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { OrgMemberJoinedEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/**
 * Org member joined notification email.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function OrgMemberJoinedEmail({
  ownerName,
  newMemberName,
  newMemberEmail,
  orgName,
  role,
  teamUrl,
  previewText,
  content: contentProp,
}: OrgMemberJoinedEmailProps) {
  const content = contentProp!;

  const vars = {
    ownerName: ownerName ?? "there",
    newMemberName: newMemberName ?? "A new member",
    newMemberEmail: newMemberEmail ?? "",
    orgName: orgName ?? "your organization",
    role: role ?? "member",
  };

  const greeting = interpolate(content.greeting, vars);

  return (
    <BaseLayout previewText={previewText ?? interpolate(content.previewText, vars)}>
      <Heading style={emailStyles.h1}>{content.heading}</Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.map((paragraph, index) => (
        <Text key={index} style={emailStyles.text}>
          {interpolate(paragraph, vars)}
        </Text>
      ))}

      {/* Member Details Card */}
      <Section style={emailStyles.infoBox}>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>Name:</strong> {newMemberName}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>Email:</strong> {newMemberEmail}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>Role:</strong> {role}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0" }}>
          <strong>Organization:</strong> {orgName}
        </Text>
      </Section>

      <Hr style={emailStyles.hr} />

      {content.primaryCta && (
        <Button href={teamUrl} style={emailStyles.button}>
          {content.primaryCta.text}
        </Button>
      )}

      <Hr style={emailStyles.hr} />

      {content.footer && (
        <Text style={emailStyles.mutedText}>{content.footer}</Text>
      )}
    </BaseLayout>
  );
}

export default OrgMemberJoinedEmail;

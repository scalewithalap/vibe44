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
  appName,
  content: contentProp,
}: OrgMemberJoinedEmailProps) {
  const content = contentProp!;

  const vars = {
    name: ownerName ?? "there",
    ownerName: ownerName ?? "there",
    newMemberName: newMemberName ?? "A new member",
    newMemberEmail: newMemberEmail ?? "",
    orgName: orgName ?? "your organization",
    role: role ?? "member",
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

      {/* Member Details Card */}
      <Section style={emailStyles.infoBox}>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>{content.memberLabel ?? "Name"}:</strong> {newMemberName}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>{content.emailLabel ?? "Email"}:</strong> {newMemberEmail}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0 0 4px" }}>
          <strong>{content.roleLabel ?? "Role"}:</strong> {role}
        </Text>
        <Text style={{ ...emailStyles.mutedText, margin: "0" }}>
          <strong>{content.organizationLabel ?? "Organization"}:</strong> {orgName}
        </Text>
      </Section>

      <Hr style={emailStyles.hr} />

      {content.primaryCta && (
        <Button href={teamUrl} style={emailStyles.button}>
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

export default OrgMemberJoinedEmail;

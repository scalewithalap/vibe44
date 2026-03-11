/**
 * Weekly Usage Digest Email Template
 *
 * Sent every Sunday at 9am UTC with the user's weekly stats.
 *
 * @module lib/email/templates/weekly-digest
 */

import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import * as React from "react";
import { BaseLayout, emailStyles } from "./components/base-layout";
import type { WeeklyDigestEmailProps } from "../types";
import { interpolate } from "@/lib/email/content";

/** Stat label styling */
const statLabel: React.CSSProperties = {
  color: "#666666",
  fontSize: "12px",
  fontWeight: "600",
  textTransform: "uppercase" as const,
  letterSpacing: "0.5px",
  margin: "0",
};

/** Stat value styling */
const statValue: React.CSSProperties = {
  color: "#1a1a1a",
  fontSize: "24px",
  fontWeight: "700",
  margin: "4px 0 16px",
};

/**
 * Weekly usage digest email.
 *
 * Content is driven by locale-resolved TypeScript catalogs via the sender function.
 */
export function WeeklyDigestEmail({
  userName,
  weekStart,
  weekEnd,
  projectsCreated,
  apiRequests,
  creditsUsed,
  creditsRemaining,
  dashboardUrl,
  previewText,
  content: contentProp,
}: WeeklyDigestEmailProps) {
  const content = contentProp!;

  const vars = {
    userName: userName ?? "there",
    weekStart: weekStart ?? "",
    weekEnd: weekEnd ?? "",
    projectsCreated: projectsCreated ?? 0,
    apiRequests: apiRequests ?? 0,
    creditsUsed: creditsUsed ?? 0,
    creditsRemaining: creditsRemaining ?? 0,
  };

  const greeting = interpolate(content.greeting, vars);

  return (
    <BaseLayout
      previewText={previewText ?? interpolate(content.previewText, vars)}
    >
      <Heading style={emailStyles.h1}>
        {interpolate(content.heading, vars)}
      </Heading>

      <Text style={emailStyles.text}>{greeting}</Text>

      {content.body.map((paragraph, index) => (
        <Text key={index} style={emailStyles.text}>
          {interpolate(paragraph, vars)}
        </Text>
      ))}

      {/* Stats Summary */}
      <Section style={emailStyles.infoBox}>
        <Text style={statLabel}>Projects Created</Text>
        <Text style={statValue}>{projectsCreated}</Text>

        <Text style={statLabel}>API Requests</Text>
        <Text style={statValue}>
          {apiRequests >= 1000
            ? `${(apiRequests / 1000).toFixed(1)}k`
            : apiRequests}
        </Text>

        <Text style={statLabel}>Credits Used</Text>
        <Text style={statValue}>{creditsUsed}</Text>

        <Text style={statLabel}>Credits Remaining</Text>
        <Text style={statValue}>{creditsRemaining}</Text>
      </Section>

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

export default WeeklyDigestEmail;

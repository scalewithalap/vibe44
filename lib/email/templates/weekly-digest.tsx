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
  name,
  weekStart,
  weekEnd,
  projectsCreated,
  apiRequests,
  creditsUsed,
  creditsRemaining,
  dashboardUrl,
  previewText,
  appName,
  content: contentProp,
}: WeeklyDigestEmailProps) {
  const content = contentProp!;

  const vars = {
    name: name ?? "there",
    weekStart: weekStart ?? "",
    weekEnd: weekEnd ?? "",
    projectsCreated: projectsCreated ?? 0,
    apiRequests: apiRequests ?? 0,
    creditsUsed: creditsUsed ?? 0,
    creditsRemaining: creditsRemaining ?? 0,
    appName: appName ?? "",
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
        <Text style={statLabel}>
          {content.projectsCreatedLabel ?? "Projects Created"}
        </Text>
        <Text style={statValue}>{projectsCreated}</Text>

        <Text style={statLabel}>{content.apiRequestsLabel ?? "API Requests"}</Text>
        <Text style={statValue}>
          {apiRequests >= 1000
            ? `${(apiRequests / 1000).toFixed(1)}k`
            : apiRequests}
        </Text>

        <Text style={statLabel}>{content.creditsUsedLabel ?? "Credits Used"}</Text>
        <Text style={statValue}>{creditsUsed}</Text>

        <Text style={statLabel}>
          {content.creditsRemainingLabel ?? "Credits Remaining"}
        </Text>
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

export default WeeklyDigestEmail;

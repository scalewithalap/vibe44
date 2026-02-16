/**
 * Base Email Layout Component
 *
 * Shared layout for all transactional emails with consistent branding,
 * responsive design, and proper structure for email clients.
 *
 * @module lib/email/templates/components/base-layout
 */

import {
  Body,
  Container,
  Head,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

interface BaseLayoutProps {
  /** Preview text shown in email clients */
  previewText?: string;
  /** Email content */
  children: React.ReactNode;
}

// ---------------------------------------------------------------------------
// COMPONENT
// ---------------------------------------------------------------------------

/**
 * Base email layout with consistent branding and structure.
 *
 * Features:
 * - Responsive container
 * - Logo header
 * - Footer with company info
 * - Dark/light mode compatible colors
 */
export function BaseLayout({ previewText, children }: BaseLayoutProps) {
  // Get branding from environment or use defaults
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://example.com";
  const supportEmail = process.env.EMAIL_REPLY_TO || "support@example.com";

  return (
    <Html lang="en">
      <Head />
      {previewText && <Preview>{previewText}</Preview>}

      <Body style={styles.body}>
        <Container style={styles.container}>
          {/* Header with Logo */}
          <Section style={styles.header}>
            <Link href={appUrl} style={styles.logoLink}>
              <Text style={styles.logoText}>{appName}</Text>
            </Link>
          </Section>

          {/* Main Content */}
          <Section style={styles.content}>{children}</Section>

          {/* Footer */}
          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              © {new Date().getFullYear()} {appName}. All rights reserved.
            </Text>
            <Text style={styles.footerText}>
              Questions? Contact us at{" "}
              <Link href={`mailto:${supportEmail}`} style={styles.footerLink}>
                {supportEmail}
              </Link>
            </Text>
            <Text style={styles.footerMuted}>
              You received this email because you have an account with {appName}
              .
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// ---------------------------------------------------------------------------
// STYLES
// ---------------------------------------------------------------------------

const styles = {
  body: {
    backgroundColor: "#f6f9fc",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Ubuntu, sans-serif',
    margin: "0 auto",
    padding: "0",
  },

  container: {
    backgroundColor: "#ffffff",
    border: "1px solid #f0f0f0",
    borderRadius: "8px",
    margin: "40px auto",
    maxWidth: "600px",
    padding: "0",
  },

  header: {
    borderBottom: "1px solid #f0f0f0",
    padding: "32px 48px",
    textAlign: "center" as const,
  },

  logoLink: {
    textDecoration: "none",
  },

  logoText: {
    color: "#000000",
    fontSize: "24px",
    fontWeight: "700",
    margin: "0",
  },

  content: {
    padding: "32px 48px",
  },

  footer: {
    borderTop: "1px solid #f0f0f0",
    padding: "24px 48px",
    textAlign: "center" as const,
  },

  footerText: {
    color: "#666666",
    fontSize: "12px",
    lineHeight: "20px",
    margin: "0 0 8px",
  },

  footerLink: {
    color: "#0066cc",
    textDecoration: "underline",
  },

  footerMuted: {
    color: "#999999",
    fontSize: "11px",
    lineHeight: "16px",
    margin: "16px 0 0",
  },
};

// ---------------------------------------------------------------------------
// SHARED STYLES (for use in templates)
// ---------------------------------------------------------------------------

/**
 * Email Styles.
 */
export const emailStyles = {
  /** Main heading */
  h1: {
    color: "#1a1a1a",
    fontSize: "24px",
    fontWeight: "600",
    lineHeight: "32px",
    margin: "0 0 24px",
  },

  /** Secondary heading */
  h2: {
    color: "#1a1a1a",
    fontSize: "18px",
    fontWeight: "600",
    lineHeight: "24px",
    margin: "24px 0 16px",
  },

  /** Body text */
  text: {
    color: "#4a4a4a",
    fontSize: "16px",
    lineHeight: "26px",
    margin: "0 0 16px",
  },

  /** Muted/secondary text */
  mutedText: {
    color: "#666666",
    fontSize: "14px",
    lineHeight: "22px",
    margin: "0 0 16px",
  },

  /** Primary CTA button */
  button: {
    backgroundColor: "#000000",
    borderRadius: "6px",
    color: "#ffffff",
    display: "inline-block",
    fontSize: "16px",
    fontWeight: "600",
    padding: "12px 24px",
    textAlign: "center" as const,
    textDecoration: "none",
  },

  /** Secondary/outline button */
  buttonSecondary: {
    backgroundColor: "#ffffff",
    border: "2px solid #000000",
    borderRadius: "6px",
    color: "#000000",
    display: "inline-block",
    fontSize: "16px",
    fontWeight: "600",
    padding: "10px 22px",
    textAlign: "center" as const,
    textDecoration: "none",
  },

  /** Link text */
  link: {
    color: "#0066cc",
    textDecoration: "underline",
  },

  /** Code/technical text */
  code: {
    backgroundColor: "#f4f4f4",
    borderRadius: "4px",
    color: "#1a1a1a",
    fontFamily: "monospace",
    fontSize: "14px",
    padding: "2px 6px",
  },

  /** Divider */
  hr: {
    border: "none",
    borderTop: "1px solid #f0f0f0",
    margin: "24px 0",
  },

  /** Info box */
  infoBox: {
    backgroundColor: "#f8f9fa",
    borderLeft: "4px solid #0066cc",
    borderRadius: "0 4px 4px 0",
    margin: "24px 0",
    padding: "16px",
  },

  /** Warning box */
  warningBox: {
    backgroundColor: "#fff8e6",
    borderLeft: "4px solid #f5a623",
    borderRadius: "0 4px 4px 0",
    margin: "24px 0",
    padding: "16px",
  },
};

export default BaseLayout;

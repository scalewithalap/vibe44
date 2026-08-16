/**
 * Email Provider & Template Types
 *
 * Provider-agnostic interface for email services.
 * Currently supports: Postmark, Resend. Easy to add: SendGrid, Mailgun, etc.
 *
 * Also defines all template prop interfaces. Every template receives an
 * `EmailTemplateContent` via the `content` prop (inherited from
 * `BaseEmailProps`), which carries locale-resolved copy loaded by the
 * sender functions in lib/email/index.ts.
 *
 * @module lib/email/types
 */

import type { ReactElement } from "react";

// ---------------------------------------------------------------------------
// SEND EMAIL OPTIONS
// ---------------------------------------------------------------------------

/**
 * Options for sending a single email.
 */
export interface SendEmailOptions {
  /** Recipient email address(es) */
  to: string | string[];

  /** Email subject line */
  subject: string;

  /** React Email component to render */
  react?: ReactElement;

  /** Pre-rendered HTML content */
  html?: string;

  /** Plain text fallback */
  text?: string;

  /** Sender email address (overrides default) */
  from?: string;

  /** Reply-to email address */
  replyTo?: string;

  /** CC recipients */
  cc?: string | string[];

  /** BCC recipients */
  bcc?: string | string[];

  /** Custom headers */
  headers?: Record<string, string>;

  /** Tags for analytics/filtering */
  tags?: Array<{ name: string; value: string }>;

  /** Schedule send time (ISO 8601 string) */
  scheduledAt?: string;
}

// ---------------------------------------------------------------------------
// EMAIL RESULT
// ---------------------------------------------------------------------------

/**
 * Result from sending an email.
 */
export interface EmailResult {
  /** Whether the email was sent successfully */
  success: boolean;

  /** Email ID from the provider (for tracking) */
  id?: string;

  /** Error message if failed */
  error?: string;
}

// ---------------------------------------------------------------------------
// EMAIL PROVIDER INTERFACE
// ---------------------------------------------------------------------------

/**
 * Email provider interface.
 *
 * All email providers must implement this interface for
 * consistent behavior across the application.
 */
export interface EmailProvider {
  /** Provider name for logging */
  readonly name: string;

  /**
   * Send a single email.
   *
   * @param options - Email configuration
   * @returns Result with success status and email ID
   */
  send(options: SendEmailOptions): Promise<EmailResult>;

  /**
   * Send multiple emails in a batch.
   * More efficient than calling send() multiple times.
   *
   * @param emails - Array of email configurations
   * @returns Array of results
   */
  sendBatch?(emails: SendEmailOptions[]): Promise<EmailResult[]>;
}

import type { EmailTemplateContent } from "@/lib/email/content";

// ---------------------------------------------------------------------------
// EMAIL TEMPLATE PROPS
// ---------------------------------------------------------------------------

/**
 * Base props for all email templates.
 */
export interface BaseEmailProps {
  /** Application name for global branding */
  appName?: string;

  /** Preview text shown in email clients */
  previewText?: string;

  /** Locale-resolved email content. When provided, templates render from this
   *  instead of importing the sync English-only `emailContent` fallback. */
  content?: EmailTemplateContent;
}

/**
 * Welcome email template props.
 */
export interface WelcomeEmailProps extends BaseEmailProps {
  /** User's name for personalization */
  name: string;

  /** Link to dashboard or getting started page */
  dashboardUrl: string;
}

/**
 * Password reset email template props.
 */
export interface PasswordResetEmailProps extends BaseEmailProps {
  /** User's name for personalization */
  name: string;

  /** Password reset link (with token) */
  resetUrl: string;

  /** Minutes until link expires */
  expiresInMinutes?: number;
}

/**
 * Subscription confirmation email template props.
 */
export interface SubscriptionConfirmedEmailProps extends BaseEmailProps {
  /** User's name */
  name: string;

  /** Plan name (e.g., "Pro", "Enterprise") */
  planName: string;

  /** Billing amount */
  amount: string;

  /** Billing interval (e.g., "month", "year") */
  interval: string;

  /** Next billing date */
  nextBillingDate: string;

  /** Link to manage subscription */
  manageUrl: string;
}

/**
 * Payment receipt email template props.
 */
export interface PaymentReceiptEmailProps extends BaseEmailProps {
  /** User's name */
  name: string;

  /** Payment amount with currency */
  amount: string;

  /** Payment date */
  date: string;

  /** Invoice/receipt number */
  invoiceNumber?: string;

  /** Product/plan description */
  description: string;

  /** Link to download receipt */
  receiptUrl?: string;
}

/**
 * Trial expiring email template props.
 */
export interface TrialExpiringEmailProps extends BaseEmailProps {
  /** User's name */
  name: string;

  /** Days remaining in trial */
  daysRemaining: number;

  /** Plan name they're trialing */
  planName: string;

  /** Link to upgrade */
  upgradeUrl: string;

  /** Formatted expiration date (e.g., "January 15, 2024") */
  expirationDate?: string;

  /** Key features they'll lose */
  features?: string[];
}

/**
 * Contact form notification email template props.
 */
export interface ContactNotificationEmailProps extends BaseEmailProps {
  /** Name of the person who submitted the form */
  senderName: string;

  /** Email of the person who submitted the form */
  senderEmail: string;

  /** Optional phone number */
  phone?: string;

  /** Subject line from the contact form */
  subject: string;

  /** Message body from the contact form */
  message: string;

  /** Formatted submission date */
  submittedAt: string;
}

/**
 * Purchase confirmation email template props.
 * Sent after a successful digital product purchase with download link.
 */
export interface PurchaseConfirmationEmailProps extends BaseEmailProps {
  /** Buyer's name */
  name: string;

  /** Product name */
  productName: string;

  /** Payment amount with currency */
  amount: string;

  /** Payment date */
  date: string;

  /** Invoice/receipt number */
  invoiceNumber?: string;

  /** Secure download URL */
  downloadUrl: string;

  /** Display file name */
  fileName: string;

  /** Hours until download link expires */
  downloadExpiryHours: number;
}

/**
 * Waitlist approved email template props.
 * Sent when an admin approves a user's waitlist entry.
 */
export interface WaitlistApprovedEmailProps extends BaseEmailProps {
  /** User's name for personalization */
  name: string;

  /** Login page URL */
  loginUrl: string;
}

/**
 * Onboarding day-3 follow-up email template props.
 * Sent 3 days after signup if the user hasn't deployed.
 */
export interface OnboardingDay3EmailProps extends BaseEmailProps {
  /** User's name */
  name: string;

  /** Quick-start guide URL */
  quickStartUrl: string;

  /** Community / Discord invite URL */
  communityUrl: string;
}

/**
 * Organization member joined notification email props.
 * Sent to the org owner when a new member accepts an invite.
 */
export interface OrgMemberJoinedEmailProps extends BaseEmailProps {
  /** Org owner's name (recipient) */
  ownerName: string;

  /** Name of the user who just joined */
  newMemberName: string;

  /** Email of the new member */
  newMemberEmail: string;

  /** Organization display name */
  orgName: string;

  /** Role assigned to the new member */
  role: string;

  /** Org team settings URL */
  teamUrl: string;
}

/**
 * Credits low warning email template props.
 * Sent when AI credits drop below a configurable threshold.
 */
export interface CreditsLowEmailProps extends BaseEmailProps {
  /** User's name */
  name: string;

  /** Number of remaining credits */
  creditsRemaining: number;

  /** Total credit limit for the tier */
  creditsLimit: number;

  /** Current tier display name */
  planName: string;

  /** Upgrade page URL */
  upgradeUrl: string;
}

/**
 * Payment failed notification email template props.
 * Provider-agnostic — does not reference any specific payment provider.
 */
export interface PaymentFailedEmailProps extends BaseEmailProps {
  /** User's name */
  name: string;

  /** Plan that failed to renew */
  planName: string;

  /** Amount that failed */
  amount: string;

  /** ISO date string of next retry */
  nextRetryDate: string;

  /** Update payment method URL */
  updatePaymentUrl: string;
}

/**
 * Weekly usage digest email template props.
 * Sent every Sunday at 9am UTC.
 */
export interface WeeklyDigestEmailProps extends BaseEmailProps {
  /** User's name */
  name: string;

  /** Formatted start of the reporting week (e.g., "Mar 3") */
  weekStart: string;

  /** Formatted end of the reporting week (e.g., "Mar 9") */
  weekEnd: string;

  /** Number of projects created this week */
  projectsCreated: number;

  /** Number of API requests made this week */
  apiRequests: number;

  /** Number of AI credits consumed this week */
  creditsUsed: number;

  /** Number of AI credits remaining */
  creditsRemaining: number;

  /** Dashboard URL */
  dashboardUrl: string;
}

// ---------------------------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------------------------

/**
 * Email configuration from environment variables.
 */
export interface EmailConfig {
  /** API key for the email provider */
  apiKey: string;

  /** Default "from" email address */
  fromEmail: string;

  /** Default "from" name */
  fromName: string;

  /** Default reply-to email */
  replyToEmail?: string;
}

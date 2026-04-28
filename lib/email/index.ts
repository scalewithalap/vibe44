/**
 * Email System (i18n-aware)
 *
 * Provider-agnostic email utilities with Postmark as the default provider.
 * Includes pre-built transactional sender functions for common SaaS emails.
 *
 * i18n FLOW:
 * 1. Each sender function accepts an optional `locale` param (defaults to "en").
 * 2. It calls `getEmailContent(locale)` to load the TypeScript catalog for that locale.
 * 3. The resolved content (subject, greeting, body, CTA, etc.) is passed as the
 *    `content` prop to the React email template.
 * 4. Subject lines are interpolated server-side before sending via the provider.
 *
 * @example
 * ```typescript
 * import { sendWelcomeEmail } from '@/lib/email';
 *
 * await sendWelcomeEmail({
 *   to: 'user@example.com',
 *   name: 'John',
 *   dashboardUrl: '/dashboard',
 *   locale: 'fr', // sends French email
 * });
 * ```
 *
 * @module lib/email
 */

import { createElement } from "react";
import { mapConcurrent } from "@/lib/utils";
import type {
  EmailProvider,
  EmailResult,
  SendEmailOptions,
  WelcomeEmailProps,
  PasswordResetEmailProps,
  SubscriptionConfirmedEmailProps,
  PaymentReceiptEmailProps,
  TrialExpiringEmailProps,
  ContactNotificationEmailProps,
  PurchaseConfirmationEmailProps,
  WaitlistApprovedEmailProps,
  OnboardingDay3EmailProps,
  OrgMemberJoinedEmailProps,
  CreditsLowEmailProps,
  PaymentFailedEmailProps,
  WeeklyDigestEmailProps,
} from "./types";
import { getEmailContent, interpolate } from "@/lib/email/content";
import { isEmailEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { config } from "@/lib/config";

// Import templates
import { WelcomeEmail } from "@/lib/email/templates/welcome";
import { PasswordResetEmail } from "@/lib/email/templates/password-reset";
import { SubscriptionConfirmedEmail } from "@/lib/email/templates/subscription-confirmed";
import { PaymentReceiptEmail } from "@/lib/email/templates/payment-receipt";
import { TrialExpiringEmail } from "@/lib/email/templates/trial-expiring";
import { ContactNotificationEmail } from "@/lib/email/templates/contact-notification";
import { PurchaseConfirmationEmail } from "@/lib/email/templates/purchase-confirmation";
import { WaitlistApprovedEmail } from "@/lib/email/templates/waitlist-approved";
import { OnboardingDay3Email } from "@/lib/email/templates/onboarding-day3";
import { OrgMemberJoinedEmail } from "@/lib/email/templates/org-member-joined";
import { CreditsLowEmail } from "@/lib/email/templates/credits-low";
import { PaymentFailedEmail } from "@/lib/email/templates/payment-failed";
import { WeeklyDigestEmail } from "@/lib/email/templates/weekly-digest";

// ---------------------------------------------------------------------------
// PROVIDER MANAGEMENT
// ---------------------------------------------------------------------------

/**
 * Supported email providers.
 */
type EmailProviderType = "postmark" | "resend" | "sendgrid" | "brevo";

let emailProvider: EmailProvider | null = null;

/**
 * Check if a provider is available (has required env vars).
 */
function isProviderAvailable(provider: EmailProviderType): boolean {
  switch (provider) {
    case "postmark":
      return !!process.env.POSTMARK_API_KEY;
    case "resend":
      return !!process.env.RESEND_API_KEY;
    case "sendgrid":
      return !!process.env.SENDGRID_API_KEY;
    case "brevo":
      return !!process.env.BREVO_API_KEY;
    default:
      return false;
  }
}

/**
 * Get the email provider (lazy-loaded).
 *
 * Provider selection order:
 * 1. Use EMAIL_PROVIDER env var if set ("sendgrid" | "postmark" | "resend" | "brevo")
 * 2. Default to SendGrid if SENDGRID_API_KEY is available
 * 3. Fall back to other providers in priority order
 */
async function getEmailProvider(): Promise<EmailProvider> {
  if (!emailProvider) {
    const requestedProvider = (process.env.EMAIL_PROVIDER?.toLowerCase() ||
      "sendgrid") as EmailProviderType;

    // Check if requested provider is available
    if (isProviderAvailable(requestedProvider)) {
      switch (requestedProvider) {
        case "postmark": {
          const { postmarkProvider } = await import(
            "@/lib/email/providers/postmark"
          );
          emailProvider = postmarkProvider;
          break;
        }
        case "resend": {
          const { resendProvider } = await import(
            "@/lib/email/providers/resend"
          );
          emailProvider = resendProvider;
          break;
        }
        case "sendgrid": {
          const { sendgridProvider } = await import(
            "@/lib/email/providers/sendgrid"
          );
          emailProvider = sendgridProvider;
          break;
        }
        case "brevo": {
          const { brevoProvider } = await import(
            "@/lib/email/providers/brevo"
          );
          emailProvider = brevoProvider;
          break;
        }
      }
    }
    // Fallback: try other providers in priority order
    else {
      const fallbackOrder: EmailProviderType[] = [
        "sendgrid",
        "postmark",
        "resend",
        "brevo",
      ];
      const fallback = fallbackOrder.find(
        (p) => p !== requestedProvider && isProviderAvailable(p),
      );

      if (fallback) {
        log.warn(
          `[Email] ${requestedProvider} not configured, falling back to ${fallback}`,
        );
        switch (fallback) {
          case "postmark": {
            const { postmarkProvider } = await import(
              "@/lib/email/providers/postmark"
            );
            emailProvider = postmarkProvider;
            break;
          }
          case "resend": {
            const { resendProvider } = await import(
              "@/lib/email/providers/resend"
            );
            emailProvider = resendProvider;
            break;
          }
          case "sendgrid": {
            const { sendgridProvider } = await import(
              "@/lib/email/providers/sendgrid"
            );
            emailProvider = sendgridProvider;
            break;
          }
          case "brevo": {
            const { brevoProvider } = await import(
              "@/lib/email/providers/brevo"
            );
            emailProvider = brevoProvider;
            break;
          }
        }
      } else {
        throw new Error(
          "[Email] No email provider available. Set POSTMARK_API_KEY, RESEND_API_KEY, SENDGRID_API_KEY, or BREVO_API_KEY.",
        );
      }
    }
  }
  return emailProvider;
}

// ---------------------------------------------------------------------------
// CORE EMAIL FUNCTION
// ---------------------------------------------------------------------------

/**
 * Send an email using the configured provider.
 *
 * @param options - Email configuration
 * @returns Result with success status and email ID
 *
 * @example
 * ```typescript
 * const result = await sendEmail({
 *   to: 'user@example.com',
 *   subject: 'Hello World',
 *   html: '<h1>Hello!</h1>',
 * });
 *
 * if (!result.success) {
 *   console.error('Failed to send:', result.error);
 * }
 * ```
 */
export async function sendEmail(
  options: SendEmailOptions,
): Promise<EmailResult> {
  if (!isEmailEnabled()) {
    return { success: false, error: "Email is disabled" };
  }
  try {
    const provider = await getEmailProvider();
    return await provider.send(options);
  } catch (error) {
    log.error("[Email] Failed to send email:", error);
    captureError(error, "email_send_error");
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to send email",
    };
  }
}

/**
 * Maximum number of concurrent email sends when using fallback.
 * Prevents rate limiting and resource exhaustion on large batches.
 */
const BATCH_CONCURRENCY_LIMIT = 10;

/**
 * Send multiple emails in a batch.
 *
 * More efficient than calling sendEmail() multiple times.
 * Uses chunking with a concurrency limit to prevent rate limiting.
 *
 * @param emails - Array of email configurations
 * @returns Array of results
 */
export async function sendBatchEmails(
  emails: SendEmailOptions[],
): Promise<EmailResult[]> {
  if (!isEmailEnabled()) {
    return emails.map(() => ({ success: false, error: "Email is disabled" }));
  }
  try {
    const provider = await getEmailProvider();

    if (provider.sendBatch) {
      return await provider.sendBatch(emails);
    }

    // Fallback: send concurrently to prevent rate limiting
    return await mapConcurrent(emails, BATCH_CONCURRENCY_LIMIT, (email) =>
      provider.send(email),
    );
  } catch (error) {
    log.error("[Email] Failed to send batch emails:", error);
    captureError(error, "email_batch_send_error");
    return emails.map(() => ({
      success: false,
      error: error instanceof Error ? error.message : "Batch send failed",
    }));
  }
}

// ---------------------------------------------------------------------------
// TRANSACTIONAL EMAIL FUNCTIONS
// ---------------------------------------------------------------------------

interface SendWelcomeEmailParams extends WelcomeEmailProps {
  to: string;
  /** User's preferred locale for i18n content. Defaults to "en". */
  locale?: string;
}

/**
 * Send a welcome email to a new user.
 *
 * @example
 * ```typescript
 * await sendWelcomeEmail({
 *   to: 'user@example.com',
 *   name: 'John',
 *   dashboardUrl: 'https://app.example.com/dashboard',
 *   locale: 'fr',
 * });
 * ```
 */
export async function sendWelcomeEmail(
  params: SendWelcomeEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.welcome;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `Welcome to ${appName}! 🎉`;

  return sendEmail({
    to,
    subject,
    react: createElement(WelcomeEmail, { ...templateProps, content, appName }),
  });
}

// ---------------------------------------------------------------------------

interface SendPasswordResetEmailParams extends PasswordResetEmailProps {
  to: string;
  /** User's preferred locale for i18n content. Defaults to "en". */
  locale?: string;
}

/**
 * Send a password reset email.
 *
 * @example
 * ```typescript
 * await sendPasswordResetEmail({
 *   to: 'user@example.com',
 *   name: 'John',
 *   resetUrl: 'https://app.example.com/reset?token=abc123',
 *   expiresInMinutes: 60,
 *   locale: 'es',
 * });
 * ```
 */
export async function sendPasswordResetEmail(
  params: SendPasswordResetEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.passwordReset;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `Reset your ${appName} password`;

  return sendEmail({
    to,
    subject,
    react: createElement(PasswordResetEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------

interface SendSubscriptionConfirmedEmailParams extends SubscriptionConfirmedEmailProps {
  to: string;
  /** User's preferred locale for i18n content. Defaults to "en". */
  locale?: string;
}

/**
 * Send a subscription confirmation email.
 *
 * @example
 * ```typescript
 * await sendSubscriptionConfirmedEmail({
 *   to: 'user@example.com',
 *   name: 'John',
 *   planName: 'Pro',
 *   amount: '$29',
 *   interval: 'month',
 *   nextBillingDate: 'February 15, 2024',
 *   manageUrl: 'https://app.example.com/billing',
 *   locale: 'fr',
 * });
 * ```
 */
export async function sendSubscriptionConfirmedEmail(
  params: SendSubscriptionConfirmedEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.subscriptionConfirmed;
  const subject = content
    ? interpolate(content.subject, {
        appName,
        planName: templateProps.planName,
      })
    : `Your ${templateProps.planName} subscription is confirmed! ✅`;

  return sendEmail({
    to,
    subject,
    react: createElement(SubscriptionConfirmedEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------

interface SendPaymentReceiptEmailParams extends PaymentReceiptEmailProps {
  to: string;
  /** User's preferred locale for i18n content. Defaults to "en". */
  locale?: string;
}

/**
 * Send a payment receipt email.
 *
 * @example
 * ```typescript
 * await sendPaymentReceiptEmail({
 *   to: 'user@example.com',
 *   name: 'John',
 *   amount: '$29.00',
 *   date: 'January 15, 2024',
 *   description: 'Pro Plan - Monthly',
 *   invoiceNumber: 'INV-2024-001',
 *   receiptUrl: 'https://app.example.com/receipts/123',
 *   locale: 'es',
 * });
 * ```
 */
export async function sendPaymentReceiptEmail(
  params: SendPaymentReceiptEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.paymentReceipt;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `Payment receipt - ${templateProps.amount}`;

  return sendEmail({
    to,
    subject,
    react: createElement(PaymentReceiptEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------

interface SendTrialExpiringEmailParams extends TrialExpiringEmailProps {
  to: string;
  /** User's preferred locale for i18n content. Defaults to "en". */
  locale?: string;
}

/**
 * Send a trial expiring reminder email.
 *
 * @example
 * ```typescript
 * await sendTrialExpiringEmail({
 *   to: 'user@example.com',
 *   name: 'John',
 *   daysRemaining: 3,
 *   planName: 'Pro',
 *   upgradeUrl: 'https://app.example.com/upgrade',
 *   features: ['Unlimited projects', 'Priority support'],
 *   locale: 'fr',
 * });
 * ```
 */
export async function sendTrialExpiringEmail(
  params: SendTrialExpiringEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.trialExpiring;
  const subject = content
    ? interpolate(content.subject, {
        appName,
        daysLeft: templateProps.daysRemaining,
      })
    : templateProps.daysRemaining === 1
      ? `⚠️ Your ${appName} trial ends tomorrow!`
      : `Your ${appName} trial ends in ${templateProps.daysRemaining} days`;

  return sendEmail({
    to,
    subject,
    react: createElement(TrialExpiringEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------

interface SendContactNotificationEmailParams extends ContactNotificationEmailProps {
  to: string;
  /** User's preferred locale for i18n content. Defaults to "en". */
  locale?: string;
}

/**
 * Send a contact form notification email to the site admin.
 *
 * @example
 * ```typescript
 * await sendContactNotificationEmail({
 *   to: 'admin@example.com',
 *   senderName: 'Jane Doe',
 *   senderEmail: 'jane@example.com',
 *   subject: 'Partnership Inquiry',
 *   message: 'Hi, I would love to discuss...',
 *   submittedAt: 'February 11, 2025',
 *   locale: 'es',
 * });
 * ```
 */
export async function sendContactNotificationEmail(
  params: SendContactNotificationEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.contactNotification;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `[${appName}] New Contact: ${templateProps.subject}`;

  return sendEmail({
    to,
    subject,
    react: createElement(ContactNotificationEmail, {
      ...templateProps,
      content,
      appName,
    }),
    replyTo: templateProps.senderEmail,
  });
}

// ---------------------------------------------------------------------------

interface SendPurchaseConfirmationEmailParams extends PurchaseConfirmationEmailProps {
  to: string;
  /** User's preferred locale for i18n content. Defaults to "en". */
  locale?: string;
}

/**
 * Send a purchase confirmation email with download link.
 *
 * @example
 * ```typescript
 * await sendPurchaseConfirmationEmail({
 *   to: 'buyer@example.com',
 *   name: 'John',
 *   productName: 'Ultimate Template Kit',
 *   amount: '$49.00',
 *   date: 'February 23, 2026',
 *   downloadUrl: 'https://app.example.com/api/downloads/abc123',
 *   fileName: 'template-kit-v2.zip',
 *   downloadExpiryHours: 72,
 *   locale: 'fr',
 * });
 * ```
 */
export async function sendPurchaseConfirmationEmail(
  params: SendPurchaseConfirmationEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.purchaseConfirmation;
  const subject = content
    ? interpolate(content.subject, {
        appName,
        productName: templateProps.productName,
      })
    : `Your purchase — ${templateProps.productName}`;

  return sendEmail({
    to,
    subject,
    react: createElement(PurchaseConfirmationEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------

interface SendWaitlistApprovedEmailParams extends WaitlistApprovedEmailProps {
  to: string;
  /** User's preferred locale for i18n content. Defaults to "en". */
  locale?: string;
}

/**
 * Send a waitlist approval notification email.
 *
 * @example
 * ```typescript
 * await sendWaitlistApprovedEmail({
 *   to: 'user@example.com',
 *   name: 'John',
 *   loginUrl: 'https://app.example.com/login',
 *   locale: 'fr',
 * });
 * ```
 */
export async function sendWaitlistApprovedEmail(
  params: SendWaitlistApprovedEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.waitlistApproved;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `You're approved! Welcome to ${appName} 🎉`;

  return sendEmail({
    to,
    subject,
    react: createElement(WaitlistApprovedEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------
// TEMPLATE 9: Onboarding Day 3
// ---------------------------------------------------------------------------

interface SendOnboardingDay3EmailParams extends OnboardingDay3EmailProps {
  to: string;
  locale?: string;
}

/**
 * Send an onboarding day-3 follow-up email.
 *
 * Triggered 3 days after signup if the user has not deployed.
 */
export async function sendOnboardingDay3Email(
  params: SendOnboardingDay3EmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.onboardingDay3;
  const subject = content
    ? interpolate(content.subject, { name: templateProps.name })
    : `Have you deployed your first project yet, ${templateProps.name}?`;

  return sendEmail({
    to,
    subject,
    react: createElement(OnboardingDay3Email, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------
// TEMPLATE 10: Org Member Joined
// ---------------------------------------------------------------------------

interface SendOrgMemberJoinedEmailParams extends OrgMemberJoinedEmailProps {
  to: string;
  locale?: string;
}

/**
 * Send a notification to the org owner when a new member joins.
 */
export async function sendOrgMemberJoinedEmail(
  params: SendOrgMemberJoinedEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.orgMemberJoined;
  const subject = content
    ? interpolate(content.subject, {
        newMemberName: templateProps.newMemberName,
        orgName: templateProps.orgName,
      })
    : `${templateProps.newMemberName} joined ${templateProps.orgName}`;

  return sendEmail({
    to,
    subject,
    react: createElement(OrgMemberJoinedEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------
// TEMPLATE 11: Credits Low Warning
// ---------------------------------------------------------------------------

interface SendCreditsLowEmailParams extends CreditsLowEmailProps {
  to: string;
  locale?: string;
}

/**
 * Send a low-credit warning email.
 */
export async function sendCreditsLowEmail(
  params: SendCreditsLowEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.creditsLow;
  const subject = content
    ? interpolate(content.subject, {
        creditsRemaining: templateProps.creditsRemaining,
      })
    : "Your AI credits are running low";

  return sendEmail({
    to,
    subject,
    react: createElement(CreditsLowEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------
// TEMPLATE 12: Payment Failed
// ---------------------------------------------------------------------------

interface SendPaymentFailedEmailParams extends PaymentFailedEmailProps {
  to: string;
  locale?: string;
}

/**
 * Send a payment-failed notification email.
 *
 * Provider-agnostic — does not reference any specific payment provider.
 */
export async function sendPaymentFailedEmail(
  params: SendPaymentFailedEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.paymentFailed;
  const subject = content
    ? interpolate(content.subject, { planName: templateProps.planName })
    : `Action required: Payment failed for your ${templateProps.planName} plan`;

  return sendEmail({
    to,
    subject,
    react: createElement(PaymentFailedEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------
// TEMPLATE 13: Weekly Digest
// ---------------------------------------------------------------------------

interface SendWeeklyDigestEmailParams extends WeeklyDigestEmailProps {
  to: string;
  locale?: string;
}

/**
 * Send a weekly usage digest email.
 *
 * Triggered by a weekly background job (Sunday 9am UTC).
 */
export async function sendWeeklyDigestEmail(
  params: SendWeeklyDigestEmailParams,
): Promise<EmailResult> {
  const { to, locale, ...templateProps } = params;
  const appName = config.app.shortName;
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.weeklyDigest;
  const subject = content
    ? interpolate(content.subject, {
        weekStart: templateProps.weekStart,
        weekEnd: templateProps.weekEnd,
      })
    : `Your week with ${appName}: ${templateProps.weekStart} – ${templateProps.weekEnd}`;

  return sendEmail({
    to,
    subject,
    react: createElement(WeeklyDigestEmail, {
      ...templateProps,
      content,
      appName,
    }),
  });
}

// ---------------------------------------------------------------------------
// RE-EXPORTS
// ---------------------------------------------------------------------------

export type {
  EmailProvider,
  EmailResult,
  SendEmailOptions,
  WelcomeEmailProps,
  PasswordResetEmailProps,
  SubscriptionConfirmedEmailProps,
  PaymentReceiptEmailProps,
  TrialExpiringEmailProps,
  ContactNotificationEmailProps,
  PurchaseConfirmationEmailProps,
  WaitlistApprovedEmailProps,
  OnboardingDay3EmailProps,
  OrgMemberJoinedEmailProps,
  CreditsLowEmailProps,
  PaymentFailedEmailProps,
  WeeklyDigestEmailProps,
} from "./types";

// Export templates for direct use
export { WelcomeEmail } from "@/lib/email/templates/welcome";
export { PasswordResetEmail } from "@/lib/email/templates/password-reset";
export { SubscriptionConfirmedEmail } from "@/lib/email/templates/subscription-confirmed";
export { PaymentReceiptEmail } from "@/lib/email/templates/payment-receipt";
export { TrialExpiringEmail } from "@/lib/email/templates/trial-expiring";
export { ContactNotificationEmail } from "@/lib/email/templates/contact-notification";
export { PurchaseConfirmationEmail } from "@/lib/email/templates/purchase-confirmation";
export { WaitlistApprovedEmail } from "@/lib/email/templates/waitlist-approved";
export { OnboardingDay3Email } from "@/lib/email/templates/onboarding-day3";
export { OrgMemberJoinedEmail } from "@/lib/email/templates/org-member-joined";
export { CreditsLowEmail } from "@/lib/email/templates/credits-low";
export { PaymentFailedEmail } from "@/lib/email/templates/payment-failed";
export { WeeklyDigestEmail } from "@/lib/email/templates/weekly-digest";

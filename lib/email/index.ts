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
} from "./types";
import { getEmailContent, interpolate } from "@/lib/email/content";
import { isEmailEnabled } from "@/lib/config/app";

// Import templates
import { WelcomeEmail } from "./templates/welcome";
import { PasswordResetEmail } from "./templates/password-reset";
import { SubscriptionConfirmedEmail } from "./templates/subscription-confirmed";
import { PaymentReceiptEmail } from "./templates/payment-receipt";
import { TrialExpiringEmail } from "./templates/trial-expiring";
import { ContactNotificationEmail } from "./templates/contact-notification";
import { PurchaseConfirmationEmail } from "./templates/purchase-confirmation";
import { WaitlistApprovedEmail } from "./templates/waitlist-approved";

// ---------------------------------------------------------------------------
// PROVIDER MANAGEMENT
// ---------------------------------------------------------------------------

/**
 * Supported email providers.
 */
type EmailProviderType = "postmark" | "resend";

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
    default:
      return false;
  }
}

/**
 * Get the email provider (lazy-loaded).
 *
 * Provider selection order:
 * 1. Use EMAIL_PROVIDER env var if set ("postmark" or "resend")
 * 2. Default to Postmark if POSTMARK_API_KEY is available
 * 3. Fall back to Resend if RESEND_API_KEY is available
 */
async function getEmailProvider(): Promise<EmailProvider> {
  if (!emailProvider) {
    const requestedProvider = (process.env.EMAIL_PROVIDER?.toLowerCase() ||
      "postmark") as EmailProviderType;

    // Check if requested provider is available
    if (isProviderAvailable(requestedProvider)) {
      if (requestedProvider === "postmark") {
        const { postmarkProvider } = await import("./providers/postmark");
        emailProvider = postmarkProvider;
      } else {
        const { resendProvider } = await import("./providers/resend");
        emailProvider = resendProvider;
      }
    }
    // Fallback: try the other provider
    else if (
      requestedProvider === "postmark" &&
      isProviderAvailable("resend")
    ) {
      console.warn(
        "[Email] POSTMARK_API_KEY not found, falling back to Resend",
      );
      const { resendProvider } = await import("./providers/resend");
      emailProvider = resendProvider;
    } else if (
      requestedProvider === "resend" &&
      isProviderAvailable("postmark")
    ) {
      console.warn(
        "[Email] RESEND_API_KEY not found, falling back to Postmark",
      );
      const { postmarkProvider } = await import("./providers/postmark");
      emailProvider = postmarkProvider;
    }
    // No provider available
    else {
      throw new Error(
        "[Email] No email provider available. Set either POSTMARK_API_KEY or RESEND_API_KEY.",
      );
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
    console.error("[Email] Failed to send email:", error);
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

    // Fallback: send in chunks to prevent rate limiting
    const results: EmailResult[] = [];

    for (let i = 0; i < emails.length; i += BATCH_CONCURRENCY_LIMIT) {
      const chunk = emails.slice(i, i + BATCH_CONCURRENCY_LIMIT);
      const chunkResults = await Promise.all(
        chunk.map((email) => provider.send(email)),
      );
      results.push(...chunkResults);
    }

    return results;
  } catch (error) {
    console.error("[Email] Failed to send batch emails:", error);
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
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.welcome;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `Welcome to ${appName}! 🎉`;

  return sendEmail({
    to,
    subject,
    react: createElement(WelcomeEmail, { ...templateProps, content }),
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
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.passwordReset;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `Reset your ${appName} password`;

  return sendEmail({
    to,
    subject,
    react: createElement(PasswordResetEmail, { ...templateProps, content }),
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
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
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
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.paymentReceipt;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `Payment receipt - ${templateProps.amount}`;

  return sendEmail({
    to,
    subject,
    react: createElement(PaymentReceiptEmail, { ...templateProps, content }),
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
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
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
    react: createElement(TrialExpiringEmail, { ...templateProps, content }),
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
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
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
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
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
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Your App";
  const allContent = await getEmailContent(locale ?? "en");
  const content = allContent.waitlistApproved;
  const subject = content
    ? interpolate(content.subject, { appName })
    : `You're approved! Welcome to ${appName} 🎉`;

  return sendEmail({
    to,
    subject,
    react: createElement(WaitlistApprovedEmail, { ...templateProps, content }),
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
} from "./types";

// Export templates for direct use
export { WelcomeEmail } from "./templates/welcome";
export { PasswordResetEmail } from "./templates/password-reset";
export { SubscriptionConfirmedEmail } from "./templates/subscription-confirmed";
export { PaymentReceiptEmail } from "./templates/payment-receipt";
export { TrialExpiringEmail } from "./templates/trial-expiring";
export { ContactNotificationEmail } from "./templates/contact-notification";
export { PurchaseConfirmationEmail } from "./templates/purchase-confirmation";
export { WaitlistApprovedEmail } from "./templates/waitlist-approved";

/**
 * =============================================================================
 * EMAIL LOCALE — English (en)
 * =============================================================================
 *
 * Source of truth for all transactional email copy.
 * Other locales (es.ts, fr.ts) must mirror this structure exactly.
 *
 * TEMPLATE KEYS:
 * - welcome:              Sent after a new user signs up
 * - passwordReset:        Sent when a user requests a password reset
 * - subscriptionConfirmed: Sent after a successful subscription purchase
 * - paymentReceipt:       Sent after each payment is processed
 * - trialExpiring:        Sent N days before a trial period ends
 * - contactNotification:  Sent to admin when a contact form is submitted
 *
 * VARIABLES (use {{variableName}} syntax):
 * - {{appName}}:          Application name from NEXT_PUBLIC_APP_NAME env var
 * - {{name}}:             Recipient's display name
 * - {{expiresIn}}:        Minutes until link expiration (passwordReset)
 * - {{planName}}:         Subscription plan name (subscriptionConfirmed, trialExpiring)
 * - {{amount}}:           Payment amount string (subscriptionConfirmed, paymentReceipt)
 * - {{interval}}:         Billing interval — "month" | "year" (subscriptionConfirmed)
 * - {{nextBillingDate}}:  Next billing date string (subscriptionConfirmed)
 * - {{date}}:             Payment date (paymentReceipt)
 * - {{description}}:      Payment description (paymentReceipt)
 * - {{invoiceNumber}}:    Invoice ID (paymentReceipt)
 * - {{daysLeft}}:         Days remaining in trial (trialExpiring)
 * - {{expirationDate}}:   Trial expiration date (trialExpiring)
 *
 * @module locales/emails/en
 * =============================================================================
 */

const messages = {
  /** Onboarding email sent immediately after signup */
  welcome: {
    subject: "Welcome to {{appName}}! 🎉",
    previewText: "Welcome aboard! Here's how to get started.",
    heading: "Welcome to {{appName}}! 🎉",
    greeting: "Hi {{name}},",
    body: [
      "Thanks for signing up! We're thrilled to have you on board. Your account is all set up and ready to go.",
      "Here's how to get started:",
    ],
    steps: [
      { number: 1, text: "Complete your profile" },
      { number: 2, text: "Explore the dashboard" },
      { number: 3, text: "Discover our features" },
    ],
    primaryCta: "Go to Dashboard →",
    footer:
      "If you have any questions, just reply to this email — we're always happy to help!",
    signOff: "Cheers,\nThe {{appName}} Team",
  },

  /** Security email for password reset requests */
  passwordReset: {
    subject: "Reset your {{appName}} password",
    previewText: "Password reset instructions inside.",
    heading: "Reset Your Password",
    greeting: "Hi {{name}},",
    body: [
      "We received a request to reset your password. If you didn't make this request, you can safely ignore this email.",
      "Click the button below to set a new password. This link will expire in {{expiresIn}} minutes.",
    ],
    primaryCta: "Reset Password →",
    footer:
      "If you didn't request a password reset, please ignore this email or contact support if you have concerns.",
    signOff: "The {{appName}} Security Team",
  },

  /** Confirmation email after a subscription is activated */
  subscriptionConfirmed: {
    subject: "You're now on {{appName}} {{planName}}! 🚀",
    previewText: "Your subscription is active. Here's what's included.",
    heading: "Subscription Confirmed! 🚀",
    greeting: "Hi {{name}},",
    body: [
      "Great news! Your {{planName}} subscription is now active.",
      "Your plan: {{planName}}\nBilling: {{amount}}/{{interval}}\nNext billing date: {{nextBillingDate}}",
    ],
    steps: [
      { number: 1, text: "All core features" },
      { number: 2, text: "Priority support" },
      { number: 3, text: "Advanced analytics" },
      { number: 4, text: "And much more..." },
    ],
    primaryCta: "Manage Subscription →",
    footer:
      "You can manage your subscription, update payment methods, or cancel anytime from your account settings.",
    signOff: "Thanks for your support!\nThe {{appName}} Team",
  },

  /** Receipt email sent after each successful payment */
  paymentReceipt: {
    subject: "Payment receipt from {{appName}}",
    previewText: "Your payment has been successfully processed.",
    heading: "Payment Receipt",
    greeting: "Hi {{name}},",
    body: [
      "We've received your payment. Here are the details:",
      "Amount: {{amount}}\nDate: {{date}}\nDescription: {{description}}\nInvoice #: {{invoiceNumber}}",
    ],
    primaryCta: "View Receipt →",
    footer: "Keep this email for your records.",
    signOff: "The {{appName}} Billing Team",
  },

  /** Reminder email sent before a free trial expires */
  trialExpiring: {
    subject: "Your {{appName}} trial ends in {{daysLeft}} days",
    previewText: "Don't lose access! Upgrade before your trial expires.",
    heading: "Your Trial Is Ending Soon",
    greeting: "Hi {{name}},",
    body: [
      "Your free trial of {{planName}} ends in {{daysLeft}} days ({{expirationDate}}).",
      "To keep full access to all features, upgrade to a paid plan before your trial expires.",
    ],
    steps: [
      { number: 1, text: "Keep all your data and settings" },
      { number: 2, text: "Continue using premium features" },
      { number: 3, text: "Unlock priority support" },
    ],
    primaryCta: "Upgrade Now →",
    secondaryCta: "Compare Plans",
    footer:
      "Questions about upgrading? Just reply to this email — we're happy to help!",
    signOff: "The {{appName}} Team",
  },

  /** Admin notification when a visitor submits the contact form */
  contactNotification: {
    subject: "New contact form message",
    previewText: "A new message has been received from the contact form.",
    heading: "New Contact Message",
    greeting: "Hello,",
    body: ["A new message has been submitted through the contact form."],
    footer: "This is an automated notification from your contact form.",
    signOff: "{{appName}} Notifications",
  },

  /** Receipt email after a digital product purchase with download link */
  purchaseConfirmation: {
    subject: "Your {{appName}} purchase — {{productName}}",
    previewText: "Your purchase is confirmed. Download your files below.",
    heading: "Purchase Confirmed! 🎉",
    greeting: "Hi {{name}},",
    body: [
      "Thank you for purchasing {{productName}}! Your payment has been processed successfully.",
      "This download link expires in {{hours}} hours. After that, you can request a new link from your purchase confirmation page.",
    ],
    primaryCta: "Download {{fileName}} →",
    footer:
      "If you have any questions about this purchase, please reply to this email or contact our support team.",
    signOff: "The {{appName}} Team",
  },

  /** Notification email sent when a waitlist entry is approved */
  waitlistApproved: {
    subject: "You're in! Welcome to {{appName}} 🎉",
    previewText: "Your waitlist request has been approved!",
    heading: "You're Approved! 🎉",
    greeting: "Hi {{name}},",
    body: [
      "Great news! Your request to join the waitlist has been approved. You now have full access to create your account and start using the platform.",
      "Click the button below to log in and get started:",
    ],
    primaryCta: "Log In Now →",
    footer:
      "If you didn't sign up for the waitlist, you can safely ignore this email.",
    signOff: "Welcome aboard!\nThe {{appName}} Team",
  },
} as const;

export default messages;

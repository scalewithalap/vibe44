/**
 * =============================================================================
 * EMAIL CONTENT ADAPTER (i18n)
 * =============================================================================
 *
 * Loads locale-specific email content from TypeScript catalogs in /locales/emails/.
 * This is the SINGLE SOURCE OF TRUTH for email copy across all languages.
 *
 * ARCHITECTURE:
 * - Each locale has a TypeScript catalog: /locales/emails/{locale}.ts
 * - `getEmailContent(locale)` dynamically imports the catalog at runtime
 * - Falls back to English (en) when the requested locale is unavailable
 * - `interpolate(template, vars)` replaces `{{key}}` placeholders
 *
 * USAGE:
 * 1. Edit /locales/emails/{locale}.ts to change email copy
 * 2. Sender functions in lib/email/index.ts call `getEmailContent(locale)`
 * 3. Resolved content is passed as a prop to each React email template
 *
 * @example
 * ```ts
 * import { getEmailContent, interpolate } from '@/lib/email/content';
 *
 * const content = await getEmailContent('fr');
 * const greeting = interpolate(content.welcome.greeting, { name: 'Jean' });
 * ```
 *
 * @module lib/email/content
 * =============================================================================
 */

/**
 * Step item for onboarding sequences.
 */
export interface EmailStep {
  number: number;
  text: string;
}

/**
 * Call-to-action button configuration.
 */
export interface EmailCTA {
  text: string;
  /** URL path (will be prefixed with app URL if relative) */
  href: string;
}

/**
 * Email template content structure.
 */
export interface EmailTemplateContent {
  /** Email subject line (supports {{variables}}) */
  subject: string;
  /** Preview text shown in email clients */
  previewText: string;
  /** Main heading (H1) */
  heading: string;
  /** Personalized greeting (use {{name}} placeholder) */
  greeting: string;
  /** Main body paragraphs */
  body: string[];
  /** Optional steps or bullet points */
  steps?: EmailStep[];
  /** Primary call-to-action button */
  primaryCta?: EmailCTA;
  /** Secondary call-to-action button */
  secondaryCta?: EmailCTA;
  /** Footer text (muted) */
  footer?: string;
  /** Sign-off text */
  signOff?: string;
}

// =============================================================================
// HELPER
// =============================================================================

/**
 * Interpolate variables into a string.
 * Replaces {{key}} with the corresponding value from the variables object.
 *
 * @example
 * interpolate("Hello {{name}}!", { name: "John" }) // "Hello John!"
 */
export function interpolate(
  template: string,
  variables: Record<string, string | number>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    String(variables[key] ?? `{{${key}}}`),
  );
}

// =============================================================================
// EMAIL CONTENT (i18n)
// =============================================================================

/**
 * Dynamically load locale-specific email content from TypeScript catalogs.
 *
 * Falls back to English if the locale is not found.
 * Call sites that send emails should pass the user's locale preference.
 *
 * @example
 * const content = await getEmailContent("fr");
 * const { welcome } = content;
 */
export async function getEmailContent(
  locale: string = "en",
): Promise<Record<string, EmailTemplateContent>> {
  let messages: Record<string, Record<string, unknown>>;

  try {
    messages = (await import(`../../locales/emails/${locale}.ts`)).default;
  } catch {
    // Fallback to English if locale catalog doesn't exist
    messages = (await import("../../locales/emails/en.ts")).default;
  }

  // CTA href mappings (locale-independent)
  const ctaHrefs: Record<string, { primary: string; secondary?: string }> = {
    welcome: { primary: "/dashboard" },
    passwordReset: { primary: "/reset-password" },
    subscriptionConfirmed: { primary: "/dashboard/settings/billing" },
    paymentReceipt: { primary: "/dashboard/settings/billing" },
    trialExpiring: { primary: "/pricing", secondary: "/pricing" },
    contactNotification: { primary: "/super-admin" },
    purchaseConfirmation: { primary: "/checkout/success" },
    waitlistApproved: { primary: "/login" },
    onboardingDay3: { primary: "/docs/quickstart" },
    orgMemberJoined: { primary: "/dashboard/settings/team" },
    creditsLow: { primary: "/pricing" },
    paymentFailed: { primary: "/dashboard/settings/billing" },
    weeklyDigest: { primary: "/dashboard" },
  };

  const result: Record<string, EmailTemplateContent> = {};

  for (const [key, value] of Object.entries(messages)) {
    const hrefs = ctaHrefs[key] ?? { primary: "/dashboard" };
    const template: EmailTemplateContent = {
      subject: (value.subject as string) ?? "",
      previewText: (value.previewText as string) ?? "",
      heading: (value.heading as string) ?? "",
      greeting: (value.greeting as string) ?? "",
      body: (value.body as string[]) ?? [],
      primaryCta: {
        text: (value.primaryCta as string) ?? "",
        href: hrefs.primary,
      },
      footer: (value.footer as string) ?? "",
      signOff: (value.signOff as string) ?? "",
    };

    if (value.steps) {
      template.steps = value.steps as EmailStep[];
    }
    if (value.secondaryCta && hrefs.secondary) {
      template.secondaryCta = {
        text: value.secondaryCta as string,
        href: hrefs.secondary,
      };
    }

    result[key] = template;
  }

  return result;
}

// =============================================================================
// TYPE EXPORTS
// =============================================================================

/**
 * Email Template Type type definition.
 */
export type EmailTemplateType =
  | "welcome"
  | "passwordReset"
  | "subscriptionConfirmed"
  | "paymentReceipt"
  | "trialExpiring"
  | "contactNotification"
  | "purchaseConfirmation"
  | "waitlistApproved"
  | "onboardingDay3"
  | "orgMemberJoined"
  | "creditsLow"
  | "paymentFailed"
  | "weeklyDigest";

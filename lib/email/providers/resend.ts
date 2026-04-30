/**
 * Resend Email Provider
 *
 * Production-ready email provider using Resend's official SDK.
 * Supports React Email templates for beautiful, responsive emails.
 *
 * @see https://resend.com/docs
 * @module lib/email/providers/resend
 */

import { Resend } from "resend";
import type {
  EmailProvider,
  EmailResult,
  SendEmailOptions,
  EmailConfig,
} from "../types";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// ---------------------------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------------------------

/**
 * Get email configuration from environment variables.
 */
function getEmailConfig(): EmailConfig {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error(
      "[ResendProvider] Missing RESEND_API_KEY environment variable",
    );
  }

  return {
    apiKey,
    fromEmail: process.env.EMAIL_FROM || "noreply@example.com",
    fromName: process.env.EMAIL_FROM_NAME || "Your App",
    replyToEmail: process.env.EMAIL_REPLY_TO,
  };
}

// ---------------------------------------------------------------------------
// RESEND CLIENT
// ---------------------------------------------------------------------------

let resendClient: Resend | null = null;

/**
 * Get or create the Resend client instance.
 */
function getResendClient(): Resend {
  if (!resendClient) {
    const config = getEmailConfig();
    resendClient = new Resend(config.apiKey);
  }
  return resendClient;
}

// ---------------------------------------------------------------------------
// RESEND PROVIDER
// ---------------------------------------------------------------------------

/**
 * Resend Email Provider Implementation.
 *
 * Features:
 * - React Email template support
 * - Batch sending for efficiency
 * - Tag support for analytics
 * - Scheduled sending
 *
 * @example
 * ```typescript
 * const provider = new ResendProvider();
 *
 * await provider.send({
 *   to: 'user@example.com',
 *   subject: 'Welcome!',
 *   react: <WelcomeEmail name="John" dashboardUrl="/dashboard" />,
 * });
 * ```
 */
export class ResendProvider implements EmailProvider {
  readonly name = "Resend";

  /**
   * Send a single email.
   */
  async send(options: SendEmailOptions): Promise<EmailResult> {
    try {
      const resend = getResendClient();
      const config = getEmailConfig();

      // Build the from address
      const from = options.from || `${config.fromName} <${config.fromEmail}>`;

      // Send the email
      const { data, error } = await resend.emails.send({
        from,
        to: Array.isArray(options.to) ? options.to : [options.to],
        subject: options.subject,
        react: options.react,
        html: options.html,
        text: options.text,
        replyTo: options.replyTo || config.replyToEmail,
        cc: options.cc
          ? Array.isArray(options.cc)
            ? options.cc
            : [options.cc]
          : undefined,
        bcc: options.bcc
          ? Array.isArray(options.bcc)
            ? options.bcc
            : [options.bcc]
          : undefined,
        headers: options.headers,
        tags: options.tags,
        scheduledAt: options.scheduledAt,
      });

      if (error) {
        log.error("[ResendProvider] Send error:", error);
        captureError(error, "resend_send_error");
        return {
          success: false,
          error: error.message,
        };
      }

      return {
        success: true,
        id: data?.id,
      };
    } catch (error) {
      log.error("[ResendProvider] Unexpected error:", error);
      captureError(error, "resend_unexpected_error");
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to send email",
      };
    }
  }

  /**
   * Send multiple emails in a batch.
   *
   * Uses Resend's batch API for better performance when sending
   * to multiple recipients or multiple different emails.
   *
   * Note: Resend batch API accepts max 100 emails per call and does NOT
   * support `attachments` or `scheduledAt` fields.
   * @see https://resend.com/docs/api-reference/emails/send-batch-emails
   */
  async sendBatch(emails: SendEmailOptions[]): Promise<EmailResult[]> {
    const RESEND_BATCH_LIMIT = 100;

    try {
      const resend = getResendClient();
      const config = getEmailConfig();
      const allResults: EmailResult[] = [];

      // Chunk emails into groups of 100 (Resend batch API limit)
      for (let i = 0; i < emails.length; i += RESEND_BATCH_LIMIT) {
        const chunk = emails.slice(i, i + RESEND_BATCH_LIMIT);

        // Build batch request (attachments & scheduledAt excluded per Resend docs)
        const batchEmails = chunk.map((options) => ({
          from: options.from || `${config.fromName} <${config.fromEmail}>`,
          to: Array.isArray(options.to) ? options.to : [options.to],
          subject: options.subject,
          react: options.react,
          html: options.html,
          text: options.text,
          replyTo: options.replyTo || config.replyToEmail,
          cc: options.cc
            ? Array.isArray(options.cc)
              ? options.cc
              : [options.cc]
            : undefined,
          bcc: options.bcc
            ? Array.isArray(options.bcc)
              ? options.bcc
              : [options.bcc]
            : undefined,
          headers: options.headers,
          tags: options.tags,
        }));

        const { data, error } = await resend.batch.send(batchEmails);

        if (error) {
          log.error("[ResendProvider] Batch send error:", error);
          captureError(error, "resend_batch_send_error");
          allResults.push(
            ...chunk.map(() => ({
              success: false as const,
              error: error.message,
            })),
          );
          continue;
        }

        // Map results — ensure array length matches input for correct correlation
        const results = data?.data || [];
        allResults.push(
          ...chunk.map((_, j) => ({
            success: j < results.length,
            id: results[j]?.id,
            ...(j >= results.length
              ? { error: "No result returned from Resend for this email" }
              : {}),
          })),
        );
      }

      return allResults;
    } catch (error) {
      log.error("[ResendProvider] Batch unexpected error:", error);
      captureError(error, "resend_batch_unexpected_error");
      // Return failure for all emails
      return emails.map(() => ({
        success: false as const,
        error: error instanceof Error ? error.message : "Batch send failed",
      }));
    }
  }
}

// ---------------------------------------------------------------------------
// EXPORT SINGLETON
// ---------------------------------------------------------------------------

/**
 * Default Resend provider instance.
 */
export const resendProvider = new ResendProvider();

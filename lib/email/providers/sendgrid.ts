/**
 * SendGrid Email Provider
 *
 * Production-ready email provider using SendGrid's official SDK.
 * Supports HTML content rendering for transactional emails.
 *
 * @see https://docs.sendgrid.com/api-reference/mail-send
 * @module lib/email/providers/sendgrid
 */

import sgMail, { type MailDataRequired } from "@sendgrid/mail";
import { render } from "@react-email/components";
import { mapConcurrent } from "@/lib/utils";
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
  const apiKey = process.env.SENDGRID_API_KEY;

  if (!apiKey) {
    throw new Error(
      "[SendGridProvider] Missing SENDGRID_API_KEY environment variable",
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
// SENDGRID PROVIDER
// ---------------------------------------------------------------------------

/**
 * SendGrid Email Provider Implementation.
 *
 * Features:
 * - React Email template support (rendered to HTML)
 * - Batch sending via send() with auto-chunking (1000 per batch)
 * - Full error extraction from ResponseError
 *
 * @example
 * ```typescript
 * const provider = new SendGridProvider();
 *
 * await provider.send({
 *   to: 'user@example.com',
 *   subject: 'Welcome!',
 *   react: <WelcomeEmail name="John" dashboardUrl="/dashboard" />,
 * });
 * ```
 */
export class SendGridProvider implements EmailProvider {
  readonly name = "SendGrid";

  private initialized = false;

  /**
   * Initialize the SendGrid client with the API key.
   */
  private init(): EmailConfig {
    const config = getEmailConfig();
    if (!this.initialized) {
      sgMail.setApiKey(config.apiKey);
      this.initialized = true;
    }
    return config;
  }

  /**
   * Render React component to HTML if provided.
   */
  private async renderReactToHtml(
    react: SendEmailOptions["react"],
  ): Promise<string | undefined> {
    if (!react) return undefined;
    return await render(react);
  }

  /**
   * Build a MailDataRequired object from SendEmailOptions.
   *
   * SendGrid's type requires at least one of: text, html, content, templateId.
   * We guarantee `html` is always a string (empty fallback) to satisfy the union.
   */
  private async buildMessage(
    options: SendEmailOptions,
    config: EmailConfig,
  ): Promise<MailDataRequired> {
    const htmlContent =
      options.html || (await this.renderReactToHtml(options.react)) || "";

    return {
      to: Array.isArray(options.to) ? options.to : [options.to],
      from: {
        email: options.from || config.fromEmail,
        name: config.fromName,
      },
      replyTo: options.replyTo || config.replyToEmail || undefined,
      subject: options.subject,
      html: htmlContent,
      text: options.text,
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
      categories: options.tags?.map((t) => t.value),
      sendAt: options.scheduledAt
        ? Math.floor(new Date(options.scheduledAt).getTime() / 1000)
        : undefined,
    };
  }

  /**
   * Send a single email.
   */
  async send(options: SendEmailOptions): Promise<EmailResult> {
    try {
      const config = this.init();
      const msg = await this.buildMessage(options, config);
      const [response] = await sgMail.send(msg);

      return {
        success: true,
        id: response.headers["x-message-id"] as string | undefined,
      };
    } catch (error: unknown) {
      const message = extractSendGridError(error);
      log.error("[SendGridProvider] Send error:", message);
      captureError(error, "sendgrid_send_error");
      throw new Error(`SendGrid error: ${message}`);
    }
  }

  /**
   * Send multiple emails in a batch.
   *
   * Uses SendGrid's send() with an array for efficiency.
   * Auto-chunks into groups of 1000 (SendGrid's per-call limit).
   */
  async sendBatch(emails: SendEmailOptions[]): Promise<EmailResult[]> {
    const SENDGRID_BATCH_LIMIT = 1000;
    const RENDER_CONCURRENCY = 10;

    try {
      const config = this.init();
      const allResults: EmailResult[] = [];

      // Chunk emails into groups of 1000 (SendGrid limit)
      for (let i = 0; i < emails.length; i += SENDGRID_BATCH_LIMIT) {
        const chunk = emails.slice(i, i + SENDGRID_BATCH_LIMIT);

        // Build messages with controlled concurrency
        const batchMessages = await mapConcurrent(
          chunk,
          RENDER_CONCURRENCY,
          (opts) => this.buildMessage(opts, config),
        );

        // Send all messages in this chunk
        try {
          await sgMail.send(batchMessages);
          allResults.push(...chunk.map(() => ({ success: true as const })));
        } catch (error: unknown) {
          const message = extractSendGridError(error);
          log.error("[SendGridProvider] Batch send error:", message);
          captureError(error, "sendgrid_batch_send_error");
          allResults.push(
            ...chunk.map(() => ({
              success: false as const,
              error: `SendGrid error: ${message}`,
            })),
          );
        }
      }

      return allResults;
    } catch (error: unknown) {
      log.error("[SendGridProvider] Batch unexpected error:", error);
      captureError(error, "sendgrid_batch_unexpected_error");
      return emails.map(() => ({
        success: false as const,
        error: error instanceof Error ? error.message : "Batch send failed",
      }));
    }
  }
}

// ---------------------------------------------------------------------------
// ERROR HELPERS
// ---------------------------------------------------------------------------

/**
 * Extract a human-readable message from a SendGrid ResponseError.
 */
function extractSendGridError(error: unknown): string {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    (error as { response?: { body?: { errors?: Array<{ message: string }> } } })
      .response?.body?.errors?.[0]?.message
  ) {
    return (
      error as { response: { body: { errors: Array<{ message: string }> } } }
    ).response.body.errors[0].message;
  }
  return error instanceof Error ? error.message : "Unknown SendGrid error";
}

// ---------------------------------------------------------------------------
// EXPORT SINGLETON
// ---------------------------------------------------------------------------

/**
 * Default SendGrid provider instance.
 */
export const sendgridProvider = new SendGridProvider();

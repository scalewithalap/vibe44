/**
 * Postmark Email Provider
 *
 * Production-ready email provider using Postmark's REST API.
 * Supports HTML content rendering for transactional emails.
 *
 * @see https://postmarkapp.com/developer/api/email-api
 * @module lib/email/providers/postmark
 */

import { render } from "@react-email/components";
import type {
  EmailProvider,
  EmailResult,
  SendEmailOptions,
  EmailConfig,
} from "../types";

// ---------------------------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------------------------

/**
 * Get email configuration from environment variables.
 */
function getEmailConfig(): EmailConfig {
  const apiKey = process.env.POSTMARK_API_KEY;

  if (!apiKey) {
    throw new Error(
      "[PostmarkProvider] Missing POSTMARK_API_KEY environment variable",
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
// POSTMARK PROVIDER
// ---------------------------------------------------------------------------

/**
 * Postmark Email Provider Implementation.
 *
 * Features:
 * - React Email template support (rendered to HTML)
 * - Batch sending for efficiency
 * - Message streams support
 *
 * @example
 * ```typescript
 * const provider = new PostmarkProvider();
 *
 * await provider.send({
 *   to: 'user@example.com',
 *   subject: 'Welcome!',
 *   react: <WelcomeEmail name="John" dashboardUrl="/dashboard" />,
 * });
 * ```
 */
export class PostmarkProvider implements EmailProvider {
  readonly name = "Postmark";

  private readonly apiUrl = "https://api.postmarkapp.com/email";
  private readonly batchApiUrl = "https://api.postmarkapp.com/email/batch";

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
   * Send a single email.
   */
  async send(options: SendEmailOptions): Promise<EmailResult> {
    try {
      const config = getEmailConfig();

      // Render React component to HTML if provided
      const htmlContent =
        options.html || (await this.renderReactToHtml(options.react));

      // Build the from address
      const from = options.from || `${config.fromName} <${config.fromEmail}>`;

      // Build request body
      const body = {
        From: from,
        To: Array.isArray(options.to) ? options.to.join(",") : options.to,
        Subject: options.subject,
        HtmlBody: htmlContent,
        TextBody: options.text,
        ReplyTo: options.replyTo || config.replyToEmail,
        Cc: options.cc
          ? Array.isArray(options.cc)
            ? options.cc.join(",")
            : options.cc
          : undefined,
        Bcc: options.bcc
          ? Array.isArray(options.bcc)
            ? options.bcc.join(",")
            : options.bcc
          : undefined,
        Headers: options.headers
          ? Object.entries(options.headers).map(([Name, Value]) => ({
              Name,
              Value,
            }))
          : undefined,
        Tag: options.tags?.[0]?.value,
        MessageStream: "outbound",
      };

      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-Postmark-Server-Token": config.apiKey,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("[PostmarkProvider] Send error:", data);
        return {
          success: false,
          error: data.Message || "Failed to send email",
        };
      }

      return {
        success: true,
        id: data.MessageID,
      };
    } catch (error) {
      console.error("[PostmarkProvider] Unexpected error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to send email",
      };
    }
  }

  /**
   * Send multiple emails in a batch.
   *
   * Uses Postmark's batch API for better performance.
   * Maximum 500 emails per batch.
   */
  async sendBatch(emails: SendEmailOptions[]): Promise<EmailResult[]> {
    try {
      const config = getEmailConfig();

      // Build batch request
      const batchEmails = await Promise.all(
        emails.map(async (options) => {
          const htmlContent =
            options.html || (await this.renderReactToHtml(options.react));
          const from =
            options.from || `${config.fromName} <${config.fromEmail}>`;

          return {
            From: from,
            To: Array.isArray(options.to) ? options.to.join(",") : options.to,
            Subject: options.subject,
            HtmlBody: htmlContent,
            TextBody: options.text,
            ReplyTo: options.replyTo || config.replyToEmail,
            Tag: options.tags?.[0]?.value,
            MessageStream: "outbound",
          };
        }),
      );

      const response = await fetch(this.batchApiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-Postmark-Server-Token": config.apiKey,
        },
        body: JSON.stringify(batchEmails),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("[PostmarkProvider] Batch send error:", data);
        return emails.map(() => ({
          success: false,
          error: data.Message || "Batch send failed",
        }));
      }

      // Map results
      return data.map(
        (result: { ErrorCode: number; MessageID: string; Message: string }) => {
          if (result.ErrorCode === 0) {
            return { success: true, id: result.MessageID };
          }
          return { success: false, error: result.Message };
        },
      );
    } catch (error) {
      console.error("[PostmarkProvider] Batch unexpected error:", error);
      return emails.map(() => ({
        success: false,
        error: error instanceof Error ? error.message : "Batch send failed",
      }));
    }
  }
}

// ---------------------------------------------------------------------------
// EXPORT SINGLETON
// ---------------------------------------------------------------------------

/**
 * Default Postmark provider instance.
 */
export const postmarkProvider = new PostmarkProvider();

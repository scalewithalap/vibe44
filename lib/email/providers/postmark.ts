/**
 * Postmark Email Provider
 *
 * Production-ready email provider using Postmark's official Node SDK.
 * Supports HTML content rendering for transactional emails.
 *
 * @see https://postmarkapp.com/developer/integration/official-libraries
 * @module lib/email/providers/postmark
 */

import { ServerClient, type Header, type Message } from "postmark";
import { render } from "react-email";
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

let postmarkClient: ServerClient | null = null;

function getPostmarkClient(): ServerClient {
  if (!postmarkClient) {
    const config = getEmailConfig();
    postmarkClient = new ServerClient(config.apiKey);
  }
  return postmarkClient;
}

function formatAddresses(addresses: string | string[] | undefined): string | undefined {
  if (!addresses) {
    return undefined;
  }
  return Array.isArray(addresses) ? addresses.join(",") : addresses;
}

function buildHeaders(headers: Record<string, string> | undefined): Header[] | undefined {
  if (!headers) {
    return undefined;
  }
  return Object.entries(headers).map(([Name, Value]) => ({ Name, Value }));
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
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

  /**
   * Render React component to HTML if provided.
   */
  private async renderReactToHtml(
    react: SendEmailOptions["react"],
  ): Promise<string | undefined> {
    if (!react) return undefined;
    return await render(react);
  }

  private getPostmarkTag(tags: SendEmailOptions["tags"]): string | undefined {
    if (!tags?.length) {
      return undefined;
    }
    if (tags.length > 1) {
      log.warn(
        `[PostmarkProvider] Only 1 tag supported per message, but ${tags.length} provided. Using first tag: "${tags[0]?.value}"`,
      );
    }
    return tags[0]?.value;
  }

  private buildMessage(
    options: SendEmailOptions,
    config: EmailConfig,
    htmlContent: string | undefined,
  ): Message {
    return {
      From: options.from || `${config.fromName} <${config.fromEmail}>`,
      To: formatAddresses(options.to),
      Subject: options.subject,
      HtmlBody: htmlContent,
      TextBody: options.text,
      ReplyTo: options.replyTo || config.replyToEmail,
      Cc: formatAddresses(options.cc),
      Bcc: formatAddresses(options.bcc),
      Headers: buildHeaders(options.headers),
      Tag: this.getPostmarkTag(options.tags),
      MessageStream: "outbound",
    };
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

      const data = await getPostmarkClient().sendEmail(
        this.buildMessage(options, config, htmlContent),
      );

      if (data.ErrorCode !== 0) {
        log.error("[PostmarkProvider] Send error:", data);
        captureError(data, "postmark_send_error");
        return {
          success: false,
          error: data.Message,
        };
      }

      return {
        success: true,
        id: data.MessageID,
      };
    } catch (error) {
      log.error("[PostmarkProvider] Unexpected error:", error);
      captureError(error, "postmark_unexpected_error");
      return {
        success: false,
        error: getErrorMessage(error, "Failed to send email"),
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
    const POSTMARK_BATCH_LIMIT = 500;
    const RENDER_CONCURRENCY = 10;

    try {
      const config = getEmailConfig();
      const allResults: EmailResult[] = [];

      // Chunk emails into groups of 500 (Postmark API limit)
      for (let i = 0; i < emails.length; i += POSTMARK_BATCH_LIMIT) {
        const chunk = emails.slice(i, i + POSTMARK_BATCH_LIMIT);

        // Render React templates with controlled concurrency
        const batchEmails = await mapConcurrent(
          chunk,
          RENDER_CONCURRENCY,
          async (options) => {
            const htmlContent =
              options.html ||
              (await this.renderReactToHtml(options.react));

            return this.buildMessage(options, config, htmlContent);
          },
        );

        const data = await getPostmarkClient().sendEmailBatch(batchEmails);

        // Map results
        allResults.push(
          ...data.map((result) => {
            if (result.ErrorCode === 0) {
              return { success: true as const, id: result.MessageID };
            }
            return { success: false as const, error: result.Message };
          }),
        );
      }

      return allResults;
    } catch (error) {
      log.error("[PostmarkProvider] Batch unexpected error:", error);
      captureError(error, "postmark_batch_unexpected_error");
      return emails.map(() => ({
        success: false as const,
        error: getErrorMessage(error, "Batch send failed"),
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

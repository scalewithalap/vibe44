/**
 * Brevo Email Provider
 *
 * Production-ready email provider using Brevo's (formerly Sendinblue)
 * Fern-generated SDK client.
 *
 * @see https://developers.brevo.com/reference/sendtransacemail
 * @module lib/email/providers/brevo
 */

import { render } from "@react-email/components";
import { BrevoClient } from "@getbrevo/brevo";
import { log } from "@/lib/system/logger";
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
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    throw new Error(
      "[BrevoProvider] Missing BREVO_API_KEY environment variable",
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
// BREVO CLIENT
// ---------------------------------------------------------------------------

let brevoClient: BrevoClient | null = null;

/**
 * Get or create the Brevo client instance.
 */
function getBrevoClient(): BrevoClient {
  if (!brevoClient) {
    const config = getEmailConfig();
    brevoClient = new BrevoClient({ apiKey: config.apiKey });
  }
  return brevoClient;
}

// ---------------------------------------------------------------------------
// BREVO PROVIDER
// ---------------------------------------------------------------------------

/**
 * Brevo Email Provider Implementation.
 *
 * Features:
 * - React Email template support (rendered to HTML)
 * - Sequential batch sending via Promise.allSettled()
 * - Full error extraction from Brevo HttpError
 *
 * @example
 * ```typescript
 * const provider = new BrevoProvider();
 *
 * await provider.send({
 *   to: 'user@example.com',
 *   subject: 'Welcome!',
 *   react: <WelcomeEmail name="John" dashboardUrl="/dashboard" />,
 * });
 * ```
 */
export class BrevoProvider implements EmailProvider {
  readonly name = "Brevo";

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
      const client = getBrevoClient();

      // Render React component to HTML if provided
      const htmlContent =
        options.html || (await this.renderReactToHtml(options.react));

      const toAddresses = Array.isArray(options.to) ? options.to : [options.to];

      const result = await client.transactionalEmails.sendTransacEmail({
        sender: {
          email: options.from || config.fromEmail,
          name: config.fromName,
        },
        to: toAddresses.map((email) => ({ email })),
        subject: options.subject,
        htmlContent: htmlContent || undefined,
        textContent: options.text,
        replyTo:
          options.replyTo || config.replyToEmail
            ? { email: options.replyTo || config.replyToEmail! }
            : undefined,
        cc: options.cc
          ? (Array.isArray(options.cc) ? options.cc : [options.cc]).map(
              (email) => ({ email }),
            )
          : undefined,
        bcc: options.bcc
          ? (Array.isArray(options.bcc) ? options.bcc : [options.bcc]).map(
              (email) => ({ email }),
            )
          : undefined,
        headers: options.headers as Record<string, unknown> | undefined,
        tags: options.tags?.map((t) => t.value),
        scheduledAt: options.scheduledAt
          ? new Date(options.scheduledAt).toISOString()
          : undefined,
      });

      return {
        success: true,
        id: result.messageId,
      };
    } catch (error: unknown) {
      const message = extractBrevoError(error);
      log.error("[BrevoProvider] Send error:", message);
      throw new Error(`Brevo error: ${message}`);
    }
  }

  /**
   * Send multiple emails in a batch.
   *
   * Brevo does not have a native batch transactional endpoint.
   * Uses sequential sends via Promise.allSettled() — identical
   * to the pattern in lib/email/providers/resend.ts.
   */
  async sendBatch(emails: SendEmailOptions[]): Promise<EmailResult[]> {
    try {
      const results = await Promise.allSettled(
        emails.map((email) => this.send(email)),
      );

      let successCount = 0;
      let failureCount = 0;

      const mapped = results.map((result, index) => {
        if (result.status === "fulfilled") {
          successCount++;
          return result.value;
        }

        failureCount++;
        const recipient = Array.isArray(emails[index].to)
          ? emails[index].to[0]
          : emails[index].to;
        const errorMsg =
          result.reason instanceof Error
            ? result.reason.message
            : "Send failed";

        log.error(
          `[BrevoProvider] Failed to send to ${recipient}: ${errorMsg}`,
        );

        return {
          success: false as const,
          error: errorMsg,
        };
      });

      log.debug(
        `[BrevoProvider] Batch complete: ${successCount} succeeded, ${failureCount} failed`,
      );

      return mapped;
    } catch (error) {
      log.error("[BrevoProvider] Batch unexpected error:", error);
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
 * Extract a human-readable message from a Brevo error.
 */
function extractBrevoError(error: unknown): string {
  if (
    error &&
    typeof error === "object" &&
    "body" in error &&
    (error as { body?: { message?: string } }).body?.message
  ) {
    return (error as { body: { message: string } }).body.message;
  }
  return error instanceof Error ? error.message : "Unknown Brevo error";
}

// ---------------------------------------------------------------------------
// EXPORT SINGLETON
// ---------------------------------------------------------------------------

/**
 * Default Brevo provider instance.
 */
export const brevoProvider = new BrevoProvider();

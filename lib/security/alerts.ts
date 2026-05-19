/**
 * =============================================================================
 * SECURITY ALERTING MODULE
 * =============================================================================
 *
 * Provides two functions:
 * 1. logAuthEvent()       — Insert security events into auth_events table
 * 2. checkAndAlertBruteForce() — Detect brute force and send alerts
 *
 * Alert delivery uses the Universal Email Adapter.
 * Falls back to console.error() when email is not configured.
 *
 * Usage:
 * ```typescript
 * import { logAuthEvent } from "@/lib/security/alerts";
 *
 * await logAuthEvent({
 *   eventType: "login_failed",
 *   severity: "warning",
 *   email: "user@example.com",
 *   ipAddress: clientIP,
 * });
 * ```
 * =============================================================================
 */

import { db } from "@/lib/db";
import { authEvents } from "@/lib/db/schema/security";
import type { NewAuthEvent } from "@/lib/db/schema/security";
import { sendEmail } from "@/lib/email";
import { and, eq, gte, count } from "drizzle-orm";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// CONSTANTS
// =============================================================================

/**
 * Number of failed login attempts from the same IP within the lookback window
 * that triggers a brute force alert.
 */
const BRUTE_FORCE_THRESHOLD = 5;

/**
 * Lookback window for brute force detection (15 minutes).
 */
const BRUTE_FORCE_WINDOW_MS = 15 * 60 * 1000;

/**
 * Email address to send security alerts to.
 * Configure via SECURITY_ALERT_EMAIL env var.
 */
function getAlertRecipient(): string | undefined {
  return process.env.SECURITY_ALERT_EMAIL || process.env.EMAIL_REPLY_TO;
}

// =============================================================================
// CORE FUNCTIONS
// =============================================================================

/**
 * Log a security event to the auth_events table.
 * Fire-and-forget safe — never throws, errors are logged to console.
 *
 * @param event - The security event to log
 */
export async function logAuthEvent(
  event: Omit<NewAuthEvent, "id" | "createdAt">,
): Promise<void> {
  try {
    await db.insert(authEvents).values(event);
  } catch (error) {
    // Never fail the parent operation — security logging is best-effort
    log.error("[security/alerts] Failed to log auth event:", error);
    captureError(error, "security_log_auth_event_failed");
  }
}

/**
 * Check for brute force patterns and send an alert if threshold is reached.
 * Queries the last 15 minutes of failed login attempts from the given IP.
 *
 * @param ip - Client IP address
 * @param email - Target email (for alert context)
 */
export async function checkAndAlertBruteForce(
  ip: string,
  email: string,
): Promise<void> {
  try {
    const windowStart = new Date(Date.now() - BRUTE_FORCE_WINDOW_MS);

    const [result] = await db
      .select({ total: count() })
      .from(authEvents)
      .where(
        and(
          eq(authEvents.ipAddress, ip),
          eq(authEvents.eventType, "login_failed"),
          gte(authEvents.createdAt, windowStart),
        ),
      );

    if (result && result.total >= BRUTE_FORCE_THRESHOLD) {
      await sendSecurityAlert({
        subject: `🚨 Brute Force Detected — ${ip}`,
        body: [
          `${result.total} failed login attempts detected from IP ${ip} in the last 15 minutes.`,
          `Latest target email: ${email}`,
          `Time: ${new Date().toISOString()}`,
          "",
          "Action: Check if this IP should be banned via the rate limit circuit breaker.",
        ].join("\n"),
      });
    }
  } catch (error) {
    log.error("[security/alerts] Brute force check failed:", error);
    captureError(error, "security_brute_force_check_failed");
  }
}

/**
 * Send a security alert via email or console fallback.
 *
 * @param alert - Alert subject and body
 */
export async function sendSecurityAlert(alert: {
  subject: string;
  body: string;
}): Promise<void> {
  const recipient = getAlertRecipient();

  if (recipient) {
    try {
      await sendEmail({
        to: recipient,
        subject: alert.subject,
        html: `<pre style="font-family: monospace; white-space: pre-wrap;">${escapeHtml(alert.body)}</pre>`,
      });
    } catch (error) {
      // Email failed — fall through to console
      log.error("[security/alerts] Email alert failed:", error);
      captureError(error, "security_email_alert_failed");
      log.error(`[SECURITY ALERT] ${alert.subject}\n${alert.body}`);
    }
  } else {
    // No recipient configured — log to console
    log.error(`[SECURITY ALERT] ${alert.subject}\n${alert.body}`);
  }
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Escape HTML to prevent injection in alert emails.
 */
function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

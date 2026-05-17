/**
 * =============================================================================
 * QSTASH WRAPPER — EMAIL DIGEST
 * =============================================================================
 *
 * Thin QStash-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * =============================================================================
 */

import { handleEmailDigest as sharedHandler } from "@/lib/jobs/handlers/email-digest";

export async function handleEmailDigest(): Promise<{
  success: boolean;
  message?: string;
}> {
  const result = await sharedHandler();
  return {
    success: result.success,
    message:
      result.message ??
      `Sent ${result.sent ?? 0}/${result.checked ?? 0} digests (${result.skipped ?? 0} skipped)`,
  };
}

/**
 * =============================================================================
 * QSTASH WRAPPER — CLEANUP WEBAUTHN
 * =============================================================================
 *
 * Thin QStash-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * =============================================================================
 */

import { handleCleanupWebauthn as sharedHandler } from "@/lib/jobs/handlers/cleanup-webauthn";

export async function handleCleanupWebauthn(): Promise<{
  success: boolean;
  message?: string;
}> {
  return sharedHandler();
}

/**
 * =============================================================================
 * SHARED HANDLER — CLEANUP WEBAUTHN CHALLENGES
 * =============================================================================
 *
 * Provider-agnostic business logic for cleaning up expired WebAuthn challenges.
 * Challenges have a 5-minute TTL and become inert after expiry.
 *
 * Used by both QStash and Trigger.dev wrappers.
 * =============================================================================
 */

import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import type { TaskResult } from "@/lib/jobs/types";

/**
 * Handle WebAuthn challenge cleanup task.
 */
export async function handleCleanupWebauthn(): Promise<TaskResult> {
  try {
    await db.execute(sql`SELECT cleanup_expired_webauthn_challenges()`);

    log.debug("[CleanupWebauthn] Expired WebAuthn challenges cleaned up");

    return { success: true, message: "Expired WebAuthn challenges cleaned up" };
  } catch (error) {
    log.error("[CleanupWebauthn] Cleanup failed:", error);
    captureError(error, "background_jobs_cleanup_webauthn_failed");
    throw error;
  }
}

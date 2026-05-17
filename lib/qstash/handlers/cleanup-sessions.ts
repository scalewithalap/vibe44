/**
 * =============================================================================
 * QSTASH WRAPPER — CLEANUP SESSIONS
 * =============================================================================
 *
 * Thin QStash-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * =============================================================================
 */

import { handleCleanupSessions as sharedHandler } from "@/lib/jobs/handlers/cleanup-sessions";

import type { TaskPayload } from "@/lib/qstash";

export async function handleCleanupSessions(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  return sharedHandler(payload);
}

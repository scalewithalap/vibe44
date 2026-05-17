/**
 * =============================================================================
 * QSTASH WRAPPER — RESET USAGE
 * =============================================================================
 *
 * Thin QStash-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * =============================================================================
 */

import { handleResetUsage as sharedHandler } from "@/lib/jobs/handlers/reset-usage";

import type { TaskPayload } from "@/lib/qstash";

export async function handleResetUsage(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  return sharedHandler(payload);
}

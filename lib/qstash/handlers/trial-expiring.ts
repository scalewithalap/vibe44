/**
 * =============================================================================
 * QSTASH WRAPPER — TRIAL EXPIRING
 * =============================================================================
 *
 * Thin QStash-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * =============================================================================
 */

import { handleTrialExpiring as sharedHandler } from "@/lib/jobs/handlers/trial-expiring";

import type { TaskPayload } from "@/lib/qstash";

export async function handleTrialExpiring(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  const userId = payload.userId as string | undefined;
  const daysLeft = (payload.daysLeft as number) ?? 3;

  if (!userId) {
    return { success: false, message: "Missing userId in payload" };
  }

  const result = await sharedHandler({ userId, daysLeft });
  return { success: result.success, message: result.message };
}

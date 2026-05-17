/**
 * =============================================================================
 * QSTASH WRAPPER — SUBSCRIPTION REMINDER
 * =============================================================================
 *
 * Thin QStash-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * =============================================================================
 */

import { handleSubscriptionReminder as sharedHandler } from "@/lib/jobs/handlers/subscription-reminder";

import type { TaskPayload } from "@/lib/qstash";

export async function handleSubscriptionReminder(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  const userId = payload.userId as string | undefined;
  const action = (payload.action as "renewal" | "expiration") || "renewal";
  const daysUntil = (payload.daysUntil as number) ?? 7;

  if (!userId) {
    return { success: false, message: "Missing userId in payload" };
  }

  const result = await sharedHandler({ userId, action, daysUntil });
  return { success: result.success, message: result.message };
}

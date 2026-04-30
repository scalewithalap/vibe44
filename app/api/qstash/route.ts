/**
 * =============================================================================
 * QSTASH WEBHOOK HANDLER
 * =============================================================================
 *
 * Main entry point for QStash-triggered background tasks.
 * Routes incoming messages to appropriate handlers based on payload type.
 *
 * ENDPOINTS:
 * - POST /api/qstash - Main webhook receiver
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { isDevMode } from "@/lib/config";
import { parseVerifiedBody, isReceiverConfigured } from "@/lib/qstash/receiver";
import { handleTrialExpiring } from "@/lib/qstash/handlers/trial-expiring";
import { handleCleanupSessions } from "@/lib/qstash/handlers/cleanup-sessions";
import { handleSubscriptionReminder } from "@/lib/qstash/handlers/subscription-reminder";
import { handleResetUsage } from "@/lib/qstash/handlers/reset-usage";
import { handleEmailDigest } from "@/lib/qstash/handlers/email-digest";
import { handleCleanupWebauthn } from "@/lib/qstash/handlers/cleanup-webauthn";
import { getTranslations } from "next-intl/server";
import { z } from "zod";

export const dynamic = "force-dynamic";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Task Payload interface definition.
 */
export interface TaskPayload {
  type: string;
  [key: string]: unknown;
}

// QStash tasks share a required `type` discriminator but each handler owns its
// own payload shape, so the route accepts additional handler-specific fields.
const TaskPayloadSchema = z.looseObject({
  type: z.string().min(1),
});

// =============================================================================
// HANDLER REGISTRY
// =============================================================================

type TaskHandler = (
  payload: TaskPayload,
) => Promise<{ success: boolean; message?: string }>;

const handlers: Record<string, TaskHandler> = {
  "trial-expiring": handleTrialExpiring,
  "cleanup-sessions": handleCleanupSessions,
  "subscription-reminder": handleSubscriptionReminder,
  "reset-usage": handleResetUsage,
  "email-digest": handleEmailDigest,
  "cleanup-webauthn": handleCleanupWebauthn,
};

// =============================================================================
// ROUTE HANDLER
// =============================================================================

/**
 * POST /api/qstash
 *
 * Receives QStash webhook calls and routes to appropriate handlers.
 * Signature verification is performed automatically.
 */
export async function POST(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  // Check if QStash is configured
  if (!isReceiverConfigured()) {
    log.warn("[QStash] Receiver not configured - skipping verification");
    // In development, allow unverified requests ONLY if explicitly opted in
    if (isDevMode() && process.env.QSTASH_ALLOW_DEV_BYPASS === "true" && !process.env.VERCEL_ENV) {
      log.warn(
        "[QStash] ⚠️ DEV BYPASS ACTIVE — signature verification skipped. " +
          "Disable by removing QSTASH_ALLOW_DEV_BYPASS from .env",
      );
      try {
        const body = await request.json();
        const parsed = TaskPayloadSchema.safeParse(body);
        if (!parsed.success) {
          return NextResponse.json(
            { error: t("missingTaskType") },
            { status: 400 },
          );
        }
        return processTask(parsed.data);
      } catch {
        return NextResponse.json({ error: t("invalidJson") }, { status: 400 });
      }
    }
    return NextResponse.json(
      { error: t("receiverNotConfigured") },
      { status: 500 },
    );
  }

  // Verify signature and parse body
  const result = await parseVerifiedBody<TaskPayload>(request);

  if (!result) {
    return NextResponse.json({ error: t("invalidSignature") }, { status: 401 });
  }

  const parsed = TaskPayloadSchema.safeParse(result.body);
  if (!parsed.success) {
    return NextResponse.json({ error: t("missingTaskType") }, { status: 400 });
  }

  return processTask(parsed.data);
}

// =============================================================================
// TASK PROCESSING
// =============================================================================

async function processTask(payload: TaskPayload): Promise<NextResponse> {
  const t = await getTranslations("Common.serverErrors");
  const { type } = payload;

  if (!type) {
    return NextResponse.json({ error: t("missingTaskType") }, { status: 400 });
  }

  const handler = handlers[type];

  if (!handler) {
    log.warn(`[QStash] Unknown task type: ${type}`);
    return NextResponse.json(
      { error: t("unknownTaskType", { type }) },
      { status: 400 },
    );
  }

  try {
    log.debug(`[QStash] Processing task: ${type}`);
    const result = await handler(payload);
    log.debug(`[QStash] Task ${type} completed: success=${result.success}`);

    return NextResponse.json({
      success: result.success,
      message: result.message,
      type,
    });
  } catch (error) {
    log.error(`[QStash] Task ${type} failed:`, error);
    captureError(error, "qstash_task_failed");

    return NextResponse.json(
      {
        error: t("taskFailed"),
        type,
      },
      { status: 500 },
    );
  }
}

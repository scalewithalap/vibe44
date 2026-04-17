/**
 * =============================================================================
 * SERVER-SIDE REALTIME BROADCAST
 * =============================================================================
 *
 * Utility for sending Supabase Realtime broadcasts from server-side code.
 * Uses the REST API directly to avoid the deprecated WebSocket fallback.
 *
 * USAGE:
 * ```typescript
 * import { broadcastToChannel } from "@/lib/realtime/broadcast";
 *
 * await broadcastToChannel("admin-updates", "new_message", {
 *   conversationId: "123",
 *   timestamp: new Date().toISOString(),
 * });
 * ```
 * =============================================================================
 */
 
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

/**
 * Send a broadcast message to a Supabase Realtime channel via REST API.
 * This is the proper way to send broadcasts from server-side code (API routes).
 *
 * @param channel - The channel name to broadcast to
 * @param event - The event name
 * @param payload - The message payload
 */
export async function broadcastToChannel(
  channel: string,
  event: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    log.error("[Broadcast] Missing Supabase credentials");
    return;
  }

  try {
    const response = await fetch(`${supabaseUrl}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseServiceKey,
      },
      body: JSON.stringify({
        messages: [
          {
            topic: channel,
            event,
            payload,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      log.error("[Broadcast] Failed:", response.status, errorText);
      captureError(new Error(`Broadcast failed: ${response.status} ${errorText}`), "broadcast_failed");
    }
  } catch (error) {
    log.error("[Broadcast] Error:", error);
    captureError(error, "broadcast_error");
  }
}

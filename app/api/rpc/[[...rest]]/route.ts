/**
 * =============================================================================
 * oRPC — NEXT.JS CATCH-ALL HANDLER
 * =============================================================================
 *
 * Mounts the oRPC router at /api/rpc/* using the RPCHandler.
 * All oRPC procedure calls are routed through this single endpoint.
 *
 * URL pattern: /api/rpc/{namespace}.{procedure}
 * Example:     /api/rpc/health.get
 *              /api/rpc/developer.listKeys
 * =============================================================================
 */

import { RPCHandler } from "@orpc/server/fetch";
import { onError } from "@orpc/server";
import { router } from "@/lib/rpc/router";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

export const dynamic = "force-dynamic";

// Create the handler with the router + error logging
const handler = new RPCHandler(router, {
  interceptors: [
    onError((error) => {
      log.error("[oRPC Error]", error);
      captureError(error, "orpc_handler");
    }),
  ],
});

// Helper to convert Next.js request to oRPC response
async function handleRequest(request: Request) {
  const { response } = await handler.handle(request, {
    prefix: "/api/rpc",
    context: { request },
  });

  return response ?? new Response("Not Found", { status: 404 });
}

// Export all HTTP methods
/**
 * H E A D component.
 */
export const HEAD = handleRequest;
/**
 * G E T component.
 */
export const GET = handleRequest;
/**
 * P O S T component.
 */
export const POST = handleRequest;
/**
 * P U T component.
 */
export const PUT = handleRequest;
/**
 * P A T C H component.
 */
export const PATCH = handleRequest;
/**
 * D E L E T E component.
 */
export const DELETE = handleRequest;

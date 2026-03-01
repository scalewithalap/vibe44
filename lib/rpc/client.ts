/**
 * =============================================================================
 * oRPC — TYPE-SAFE CLIENT
 * =============================================================================
 *
 * End-to-end type-safe API client inferred from the server router.
 *
 * Usage (browser):
 *   import { client } from "@/lib/rpc/client";
 *   const health = await client.health.get();
 *   const keys = await client.developer.listKeys();
 *
 * Usage (external / SDK):
 *   import { createClient } from "@/lib/rpc/client";
 *   const api = createClient("https://yourapp.com/api/rpc");
 *   const sub = await api.billing.getSubscription();
 * =============================================================================
 */

import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { RouterClient } from "@orpc/server";
import type { router } from "./router";
import { config } from "../config";

// -----------------------------------------------------------------------------
// TYPE
// -----------------------------------------------------------------------------

/** Fully-typed client inferred from the server router */
type Client = RouterClient<typeof router>;

// -----------------------------------------------------------------------------
// LINK (transport layer)
// -----------------------------------------------------------------------------

/** Default link for same-origin browser calls */
const link = new RPCLink({
  url: typeof window !== "undefined" ? "/api/rpc" : `${config.app.url}/api/rpc`,
  headers: async () => {
    if (typeof window !== "undefined") {
      return {};
    }
    // Server-side: forward cookies for auth
    const { headers } = await import("next/headers");
    const h = await headers();
    return Object.fromEntries(h.entries());
  },
});

// -----------------------------------------------------------------------------
// DEFAULT CLIENT (same-origin, browser usage)
// -----------------------------------------------------------------------------

/**
 * Type-safe oRPC client for browser usage.
 *
 * @example
 * ```ts
 * import { client } from "@/lib/rpc/client";
 *
 * // Full autocomplete on all procedures:
 * const health = await client.health.get();
 * const keys = await client.developer.listKeys();
 * const sub = await client.billing.getSubscription();
 * ```
 */
export const client: Client = createORPCClient(link);

// -----------------------------------------------------------------------------
// FACTORY (external / SDK usage)
// -----------------------------------------------------------------------------

/**
 * Create a type-safe client pointing to any oRPC endpoint.
 * Useful for external SDK consumers or server-to-server calls.
 *
 * @param baseUrl - Full URL to the oRPC handler (e.g. "https://app.example.com/api/rpc")
 * @param token - Optional Bearer token for authentication
 */
export function createClient(baseUrl: string, token?: string): Client {
  const externalLink = new RPCLink({
    url: baseUrl,
    headers: () => {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      return headers;
    },
  });

  return createORPCClient(externalLink);
}

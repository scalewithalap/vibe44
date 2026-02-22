/**
 * =============================================================================
 * RATE LIMIT WRAPPER
 * =============================================================================
 *
 * Higher-order function to wrap Next.js API route handlers with rate limiting.
 * Provides automatic user identification and tier-aware rate limiting.
 *
 * USAGE:
 * ```ts
 * import { withRateLimit } from '@/lib/ratelimit/with-rate-limit';
 *
 * async function handler(request: Request) {
 *   // Your handler code
 * }
 *
 * export const POST = withRateLimit(handler, { tier: 'pro' });
 * ```
 * =============================================================================
 */

import { NextRequest } from "next/server";
import { createClient } from "@/lib/auth/server";
import {
  rateLimit,
  createRateLimitResponse,
  getRateLimitHeaders,
  isRateLimitingEnabled,
  type SubscriptionTier,
  type RateLimitResult,
} from "@/lib/ratelimit";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Rate Limit Options interface definition.
 */
export interface RateLimitOptions {
  /**
   * Subscription tier for rate limiting.
   * Can be a static value or a function that returns the tier.
   */
  tier?:
    | SubscriptionTier
    | ((request: NextRequest) => Promise<SubscriptionTier>);

  /**
   * Custom identifier function. Defaults to user ID or IP address.
   */
  getIdentifier?: (request: NextRequest) => Promise<string>;

  /**
   * Whether to skip rate limiting entirely (useful for admin routes).
   */
  skip?: boolean | ((request: NextRequest) => Promise<boolean>);
}

/**
 * Route Handler type definition.
 */
export type RouteHandler = (
  request: NextRequest,
  context?: { params?: Record<string, string> },
) => Promise<Response>;

// =============================================================================
// IDENTIFIER EXTRACTION
// =============================================================================

/**
 * Default identifier extraction logic.
 * Returns user ID if authenticated, otherwise falls back to IP address.
 */
async function getDefaultIdentifier(request: NextRequest): Promise<string> {
  // Try to get authenticated user ID first
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user?.id) return `user:${user.id}`;
  } catch {
    // User not authenticated, continue to IP
  }

  // Fall back to IP address.
  // Prefer x-real-ip (injected by trusted reverse proxy, not spoofable by clients).
  // On Vercel/Railway, both headers are set by the platform edge and cannot be
  // spoofed by end users. If self-hosting behind a custom proxy, ensure the proxy
  // strips and re-sets these headers from upstream requests.
  const realIp = request.headers.get("x-real-ip");
  const forwarded = request.headers.get("x-forwarded-for");
  const rawIp = realIp?.trim() || forwarded?.split(",")[0]?.trim() || "unknown";

  // Basic IP format validation (IPv4 or IPv6 characters only) to prevent
  // arbitrary strings from being used as rate-limit keys.
  const isValidIp = rawIp !== "unknown" && /^[\d.:a-fA-F]+$/.test(rawIp);
  return `ip:${isValidIp ? rawIp : "unknown"}`;
}

/**
 * Get user's subscription tier from the database.
 */
async function getUserTier(): Promise<SubscriptionTier> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.id) return "free";

    // This would normally query the database for the user's subscription
    // For now, we'll check user metadata or default to free
    const tier = user.app_metadata?.tier as SubscriptionTier | undefined;
    if (tier && ["free", "starter", "pro"].includes(tier)) {
      return tier;
    }

    return "free";
  } catch {
    return "free";
  }
}

// =============================================================================
// HIGHER-ORDER FUNCTION
// =============================================================================

/**
 * Wrap an API route handler with rate limiting.
 *
 * @param handler - The route handler to wrap
 * @param options - Rate limiting configuration
 * @returns Wrapped handler with rate limiting
 *
 * @example
 * ```ts
 * // Static tier
 * // Static tier
 * export const POST = withRateLimit(handler, { tier: 'free' });
 *
 * // Dynamic tier based on user
 * // Dynamic tier based on user
 * export const POST = withRateLimit(handler); // Auto-detects tier
 *
 * // Skip rate limiting for admins
 * // Skip rate limiting for admins
 * export const POST = withRateLimit(handler, {
 *   skip: async (req) => {
 *     const user = await getUser(req);
 *     return user?.role === 'admin';
 *   }
 * });
 * ```
 */
export function withRateLimit(
  handler: RouteHandler,
  options: RateLimitOptions = {},
): RouteHandler {
  return async (request: NextRequest, context) => {
    // Check if rate limiting is enabled
    if (!isRateLimitingEnabled()) {
      // Graceful degradation: proceed without rate limiting
      return handler(request, context);
    }

    // Check if should skip rate limiting
    if (options.skip) {
      const shouldSkip =
        typeof options.skip === "function"
          ? await options.skip(request)
          : options.skip;
      if (shouldSkip) {
        return handler(request, context);
      }
    }

    // Get identifier
    const identifier = options.getIdentifier
      ? await options.getIdentifier(request)
      : await getDefaultIdentifier(request);

    // Get tier
    let tier: SubscriptionTier;
    if (options.tier) {
      tier =
        typeof options.tier === "function"
          ? await options.tier(request)
          : options.tier;
    } else {
      tier = await getUserTier();
    }

    // Check rate limit
    const result: RateLimitResult = await rateLimit(identifier, tier);

    // If rate limited, return 429
    if (!result.success) {
      return createRateLimitResponse(result);
    }

    // Proceed with handler and add rate limit headers to response
    const response = await handler(request, context);

    // Clone response to add headers
    const newHeaders = new Headers(response.headers);
    const rateLimitHeaders = getRateLimitHeaders(result);
    Object.entries(rateLimitHeaders).forEach(([key, value]) => {
      if (value) newHeaders.set(key, value);
    });

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  };
}

/**
 * Simple rate limit check middleware (for use in existing handlers).
 * Throws a 429 Response if rate limit is exceeded.
 *
 * @example
 * ```ts
 * export async function POST(request: Request) {
 *   await checkRateLimit(request, 'pro');
 *   // ... rest of handler
 * }
 * ```
 */
export async function checkRateLimit(
  request: NextRequest,
  tier: SubscriptionTier = "free",
): Promise<RateLimitResult> {
  if (!isRateLimitingEnabled()) {
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }

  const identifier = await getDefaultIdentifier(request);
  return rateLimit(identifier, tier);
}

/**
 * =============================================================================
 * UPSTASH RATE LIMITER
 * =============================================================================
 *
 * Edge-first rate limiting with circuit breaker protection.
 * Provides tiered quotas based on subscription tier and automatic IP banning
 * for repeat offenders.
 *
 * ARCHITECTURE:
 * 1. **Edge-First Denial**: Rate limiting runs in middleware BEFORE any
 *    heavy operations (auth, database queries) to protect backend resources.
 *
 * 2. **Circuit Breaker**: IPs that hit 429 more than 5 times in 1 minute
 *    are automatically banned for 24 hours using Redis SETEX.
 *
 * 3. **Tiered Quotas**: Different limits for free/starter/pro users.
 *
 * USAGE:
 * ```ts
 * import { edgeRateLimit, isIPBanned, banIP } from '@/lib/ratelimit';
 * import { getClientIp } from '@/lib/utils';
 *
 * // In middleware - runs before auth
 * const ip = getClientIp(request);
 *
 * if (await isIPBanned(ip)) {
 *   return new Response('Forbidden', { status: 403 });
 * }
 *
 * const result = await edgeRateLimit(ip);
 * if (!result.success) {
 *   return createRateLimitResponse(result);
 * }
 * ```
 * =============================================================================
 */

import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { shouldEnforceRateLimit } from "@/lib/config";
import {
  type PricingTierId,
  getTierRateLimit,
  getDefaultTierId,
} from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Subscription Tier type definition.
 * Re-exported from config for consumers that need it.
 */
export type SubscriptionTier = PricingTierId;

/**
 * Rate Limit Result interface definition.
 */
export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

// =============================================================================
// CONSTANTS
// =============================================================================

/**
 * Number of 429 responses before an IP is banned.
 */
const CIRCUIT_BREAKER_THRESHOLD = 5;

/**
 * Time window for circuit breaker counting (in seconds).
 */
const CIRCUIT_BREAKER_WINDOW = 60; // 1 minute

/**
 * How long to ban an IP (in seconds).
 */
const BAN_DURATION = 86400; // 24 hours

/**
 * Redis key prefixes.
 */
const KEYS = {
  rateLimitViolations: "ratelimit:violations:",
  bannedIP: "ratelimit:banned:",
} as const;

// =============================================================================
// REDIS CLIENT
// =============================================================================

/**
 * Lazy-loaded Redis client. Only initialized when rate limiting is used.
 */
let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
      throw new Error(
        "UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set",
      );
    }

    redis = new Redis({ url, token });
  }
  return redis;
}

// =============================================================================
// TIER CONFIGURATION
// =============================================================================

/**
 * Rate limit configuration.
 * Tier-specific limits are derived dynamically from PRICING_TIERS.
 * Each tier's `rateLimit` field defines `{ requests, window }`.
 * Falls back to { requests: 100, window: "1 d" } if not configured.
 */

// =============================================================================
// RATE LIMITER FACTORY
// =============================================================================

const rateLimiters: Map<string, Ratelimit> = new Map();

/**
 * Get or create a rate limiter for a specific subscription tier.
 * Derives configuration from PRICING_TIERS dynamically.
 */
export function getRateLimiter(tier: SubscriptionTier): Ratelimit {
  const existing = rateLimiters.get(tier);
  if (existing) return existing;

  const config = getTierRateLimit(tier);
  const limiter = new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(
      config.requests,
      config.window as Duration,
    ),
    prefix: `ratelimit:${tier}`,
    analytics: true,
  });

  rateLimiters.set(tier, limiter);
  return limiter;
}

/**
 * Get the edge rate limiter (for IP-based limiting in middleware).
 */
export function getEdgeRateLimiter(): Ratelimit {
  const existing = rateLimiters.get("edge");
  if (existing) return existing;

  const EDGE_LIMIT = { requests: 60, window: "1 m" };

  const limiter = new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(
      EDGE_LIMIT.requests,
      EDGE_LIMIT.window as Duration,
    ),
    prefix: "ratelimit:edge",
    analytics: true,
  });

  rateLimiters.set("edge", limiter);
  return limiter;
}

// =============================================================================
// CIRCUIT BREAKER
// =============================================================================

/**
 * Check if an IP address is currently banned.
 *
 * @param ip - The IP address to check
 * @returns True if the IP is banned
 */
export async function isIPBanned(ip: string): Promise<boolean> {
  if (!isRateLimitingEnabled()) return false;

  try {
    const redis = getRedis();
    const banned = await redis.get(`${KEYS.bannedIP}${ip}`);
    return banned === "1";
  } catch (error) {
    log.error("[RATELIMIT] Error checking ban status:", error);
    captureError(error, "ratelimit_check_ban_status_error");
    return false; // Fail open to not block legitimate traffic
  }
}

/**
 * Ban an IP address for the configured duration.
 *
 * @param ip - The IP address to ban
 */
export async function banIP(ip: string): Promise<void> {
  if (!isRateLimitingEnabled()) return;

  try {
    const redis = getRedis();
    await redis.setex(`${KEYS.bannedIP}${ip}`, BAN_DURATION, "1");
    log.warn(`[RATELIMIT] Banned IP ${ip} for ${BAN_DURATION} seconds`);
  } catch (error) {
    log.error("[RATELIMIT] Error banning IP:", error);
    captureError(error, "ratelimit_ban_ip_error");
  }
}

/**
 * Record a rate limit violation for circuit breaker tracking.
 * If the threshold is exceeded, the IP is automatically banned.
 *
 * @param ip - The IP address that violated the rate limit
 * @returns True if the IP was banned as a result
 */
export async function recordViolation(ip: string): Promise<boolean> {
  if (!isRateLimitingEnabled()) return false;

  try {
    const redis = getRedis();
    const key = `${KEYS.rateLimitViolations}${ip}`;

    // Increment violation count with TTL
    const pipeline = redis.pipeline();
    pipeline.incr(key);
    pipeline.expire(key, CIRCUIT_BREAKER_WINDOW);
    const results = await pipeline.exec();

    const count = (results[0] as number) || 0;

    if (count >= CIRCUIT_BREAKER_THRESHOLD) {
      await banIP(ip);
      // Clean up the violation counter
      await redis.del(key);
      return true;
    }

    return false;
  } catch (error) {
    log.error("[RATELIMIT] Error recording violation:", error);
    captureError(error, "ratelimit_record_violation_error");
    return false;
  }
}

// =============================================================================
// RATE LIMIT FUNCTIONS
// =============================================================================

/**
 * Check rate limit for an identifier (user ID or IP address).
 *
 * @param identifier - Unique identifier (user ID, IP address, API key)
 * @param tier - Subscription tier for quota lookup
 * @returns Rate limit result with success status and remaining quota
 *
 * @example
 * ```ts
 * const result = await rateLimit(userId, 'pro');
 * if (!result.success) {
 *   return new Response('Too Many Requests', {
 *     status: 429,
 *     headers: { 'Retry-After': String(result.retryAfter) }
 *   });
 * }
 * ```
 */
export async function rateLimit(
  identifier: string,
  tier: SubscriptionTier = getDefaultTierId(),
): Promise<RateLimitResult> {
  try {
    const limiter = getRateLimiter(tier);
    const result = await limiter.limit(identifier);

    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
      retryAfter: result.success
        ? undefined
        : Math.ceil((result.reset - Date.now()) / 1000),
    };
  } catch (error) {
    // Fail open: allow request when Redis is unavailable.
    log.warn(
      "[RATELIMIT] Redis unavailable for tier rate limit, failing open:",
      error,
    );
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }
}

/**
 * Edge-first rate limiting for proxy (middleware).
 * Uses IP-based limiting with more restrictive quotas.
 * Designed to run BEFORE auth to protect backend resources.
 *
 * @param ip - Client IP address
 * @returns Rate limit result
 *
 * @example
 * ```ts
 * // In proxy.ts
 * const ip = getClientIp(request);
 * const result = await edgeRateLimit(ip);
 * if (!result.success) {
 *   await recordViolation(ip); // Track for circuit breaker
 *   return createRateLimitResponse(result);
 * }
 * ```
 */
export async function edgeRateLimit(ip: string): Promise<RateLimitResult> {
  try {
    const limiter = getEdgeRateLimiter();
    const result = await limiter.limit(ip);

    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
      retryAfter: result.success
        ? undefined
        : Math.ceil((result.reset - Date.now()) / 1000),
    };
  } catch (error) {
    // Fail open: allow request when Redis is unavailable.
    // A broken rate limiter must never block legitimate traffic — availability
    // takes priority. The Sentry alert still fires so the team can investigate.
    log.warn("[RATELIMIT] Redis unavailable for edge rate limit, failing open:", error);
    captureError(error, "ratelimit_edge_redis_unavailable");
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }
}

/**
 * Check if rate limiting is configured and should be enforced.
 * Delegates to `shouldEnforceRateLimit()` from `lib/config/environment.ts`
 * (the single source of truth for environment-based guards).
 *
 * Returns false if:
 * - NODE_ENV=development (development mode)
 * - Upstash credentials are not configured
 */
export function isRateLimitingEnabled(): boolean {
  return shouldEnforceRateLimit();
}

// =============================================================================
// RESPONSE HELPERS
// =============================================================================

/**
 * Headers to include in rate-limited responses.
 */
export function getRateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.reset),
    ...(result.retryAfter && { "Retry-After": String(result.retryAfter) }),
  };
}

/**
 * Create a 429 Too Many Requests response with proper headers.
 */
export function createRateLimitResponse(result: RateLimitResult): Response {
  return new Response(
    JSON.stringify({
      error: "Too Many Requests",
      message: `Rate limit exceeded. Please retry after ${result.retryAfter} seconds.`,
      retryAfter: result.retryAfter,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        ...getRateLimitHeaders(result),
      },
    },
  );
}

/**
 * Create a 403 Forbidden response for banned IPs.
 */
export function createBannedResponse(): Response {
  return new Response(
    JSON.stringify({
      error: "Forbidden",
      message:
        "Your IP has been temporarily blocked due to excessive requests. Please try again later.",
    }),
    {
      status: 403,
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}

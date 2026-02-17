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
 *
 * // In middleware - runs before auth
 * const ip = request.headers.get('x-forwarded-for') ?? '127.0.0.1';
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

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { isDevMode } from "@/lib/config";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Subscription Tier type definition.
 */
export type SubscriptionTier = "free" | "starter" | "pro";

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
 * Rate limit configuration per subscription tier.
 * Uses sliding window algorithm for smooth rate limiting.
 */
const TIER_LIMITS = {
  free: {
    requests: 100,
    window: "1 d", // 100 requests per day
  },
  starter: {
    requests: 1000,
    window: "1 d", // 1,000 requests per day
  },
  pro: {
    requests: 10000,
    window: "1 d", // 10,000 requests per day
  },
} as const;

/**
 * Edge rate limit for unauthenticated requests (IP-based).
 * More restrictive than authenticated limits.
 */
const EDGE_LIMIT = {
  requests: 60,
  window: "1 m", // 60 requests per minute per IP
} as const;

// =============================================================================
// RATE LIMITER FACTORY
// =============================================================================

const rateLimiters: Map<SubscriptionTier | "edge", Ratelimit> = new Map();

/**
 * Get or create a rate limiter for a specific subscription tier.
 */
export function getRateLimiter(tier: SubscriptionTier): Ratelimit {
  const existing = rateLimiters.get(tier);
  if (existing) return existing;

  const config = TIER_LIMITS[tier];
  const limiter = new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(config.requests, config.window),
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

  const limiter = new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(EDGE_LIMIT.requests, EDGE_LIMIT.window),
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
    console.error("[RATELIMIT] Error checking ban status:", error);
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
    console.warn(`[RATELIMIT] Banned IP ${ip} for ${BAN_DURATION} seconds`);
  } catch (error) {
    console.error("[RATELIMIT] Error banning IP:", error);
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
    console.error("[RATELIMIT] Error recording violation:", error);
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
  tier: SubscriptionTier = "free",
): Promise<RateLimitResult> {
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
}

/**
 * Edge-first rate limiting for middleware.
 * Uses IP-based limiting with more restrictive quotas.
 * Designed to run BEFORE auth to protect backend resources.
 *
 * @param ip - Client IP address
 * @returns Rate limit result
 *
 * @example
 * ```ts
 * // In middleware.ts
 * const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
 * const result = await edgeRateLimit(ip);
 * if (!result.success) {
 *   await recordViolation(ip); // Track for circuit breaker
 *   return createRateLimitResponse(result);
 * }
 * ```
 */
export async function edgeRateLimit(ip: string): Promise<RateLimitResult> {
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
}

/**
 * Check if rate limiting is configured and should be enforced.
 * Returns false if:
 * - NODE_ENV=development (development mode)
 * - Upstash credentials are not configured
 */
export function isRateLimitingEnabled(): boolean {
  // Check for dev mode first (NODE_ENV is auto-set by Next.js)
  if (isDevMode()) {
    return false;
  }
  return !!(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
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
